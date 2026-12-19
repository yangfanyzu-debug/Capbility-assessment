import copy
import csv
import io
from contextlib import nullcontext
from types import SimpleNamespace

import pytest

from app import main, service
from app.db import Job
from app.parsing import InvalidResponse, parse_capacity


def entry(cpu="2c", value=0.1):
    return {
        "参照集群": "reference-is-not-the-requested-cluster",
        "推荐规格": {"CPU": cpu, "内存": "4G", "磁盘": "20Gb"},
        "本地集群信息": [{"ip": "1", "idc": "A"}, {"ip": "2", "idc": "B"}],
        "数据": {"CPU使用率": [["2026-01-01"], [value]]},
    }


def parse(entries):
    return parse_capacity({"code": "0000", "data": {"ES": entries}}, "ES")


def context(entries):
    state, note, result = parse(entries)
    run = SimpleNamespace(
        id="run",
        system_id="A",
        system_name="系统A",
        mode="real",
        parent_id=None,
        options={"stale_days": 7},
    )
    job = SimpleNamespace(
        id="job",
        run_id=run.id,
        kind="capacity",
        module="ES",
        cluster="requested-cluster",
        nodes=entry()["本地集群信息"],
        result=result,
        status=state,
        note=note,
        collection_round=0,
        requests=1,
        next_at=0,
        evaluated_at=1,
        origin_job_id=None,
    )
    return job, run


def test_multiple_results_keep_order_specs_curves_and_duplicates():
    entries = [entry("2c", 0.1), entry("8c", 0.9), entry("2c", 0.1)]
    original = copy.deepcopy(entries)
    state, note, result = parse(entries)
    assert state == "success" and "3 条" in note
    assert result["raw"] == entries == original
    assert [item["index"] for item in result["items"]] == [1, 2, 3]
    assert [item["spec"]["CPU"] for item in result["items"]] == ["2c", "8c", "2c"]
    assert result["spec"] == {}  # A cluster summary must not silently adopt the first result.
    assert [item["数据"]["CPU使用率"][1] for item in result["raw"]] == [
        [0.1],
        [0.9],
        [0.1],
    ]


def test_component_array_has_no_single_result_count_limit():
    state, _, result = parse([entry()] * 100)
    assert state == "success" and len(result["items"]) == 100


@pytest.mark.parametrize(
    "entries, reason",
    [(None, "必须是评估结果数组"), ([], "为空")],
)
def test_component_structure_errors_are_specific(entries, reason):
    with pytest.raises(InvalidResponse, match=reason):
        parse(entries)
    with pytest.raises(InvalidResponse, match="缺少请求组件 data.ES"):
        parse_capacity({"code": "0000", "data": {"NGINX": [entry()]}}, "ES")


def test_invalid_record_preserves_other_results_and_its_original_position():
    state, note, result = parse([entry(), None, {"推荐规格": {"CPU": "8c"}}])
    assert state == "incomplete"
    assert [item["status"] for item in result["items"]] == ["success", "failed", "incomplete"]
    assert result["raw"][1] is None
    assert result["items"][2]["spec"] == {"CPU": "8c"}
    assert "第 2 条" in note and "第 3 条" in note
    assert parse([{}, None])[0] == "failed"


def test_collection_response_does_not_enter_result_parsing():
    assert parse_capacity({"code": "0001", "msg": "采集中"}, "ES") == ("collecting", "采集中", None)


def test_rows_count_machines_once_and_expose_each_recommendation():
    job, run = context([entry("2c"), entry("8c", 0.9), entry("2c")])
    rows = service.job_rows(job, run)
    assert len(rows) == 2 and sum(row["count"] for row in rows) == 2
    assert all(row["assessment_count"] == 3 and row["recommendation"] == {} for row in rows)
    assert [view["recommendation"]["CPU"] for view in rows[0]["assessments"]] == ["2c", "8c", "2c"]
    assert all("charts" not in view for view in rows[0]["assessments"])


def test_detail_keeps_independent_curves_and_complete_raw_fallback(monkeypatch):
    entries = [entry("2c"), entry("8c", 0.9), entry("2c")]
    job, run = context(entries)
    monkeypatch.setattr(
        service.db,
        "Session",
        lambda: nullcontext(SimpleNamespace(get=lambda model, _id: job if model is Job else run)),
    )
    detail = service.detail(job.id)
    assert len(detail["assessments"]) == 3
    assert [view["charts"][0]["points"][0]["value"] for view in detail["assessments"]] == [
        0.1,
        0.9,
        0.1,
    ]
    assert detail["charts"] == []  # Never present one result as the whole cluster's curve.
    assert '"8c"' in detail["fallback_response"]["excerpt"]
    assert all(view["reference"] == entries[0]["参照集群"] for view in detail["assessments"])


def test_single_legacy_snapshot_remains_readable(monkeypatch):
    job, run = context([entry()])
    del job.result["items"]
    rows = service.job_rows(job, run)
    assert rows[0]["recommendation"]["CPU"] == "2c"
    assert rows[0]["assessment_count"] == 1
    monkeypatch.setattr(
        service.db,
        "Session",
        lambda: nullcontext(SimpleNamespace(get=lambda model, _id: job if model is Job else run)),
    )
    detail = service.detail(job.id)
    assert detail["charts"] == detail["assessments"][0]["charts"]


def test_csv_exports_all_results_without_duplicating_machine_rows(monkeypatch):
    job, run = context([entry("2c"), entry("8c"), entry("2c")])
    rows = service.job_rows(job, run)
    monkeypatch.setattr(main.service, "batch_data", lambda *_args: {"rows": rows})
    response = main.export("batch")
    exported = list(csv.DictReader(io.StringIO(response.body.decode("utf-8-sig"))))
    assert len(exported) == 2
    assert sum(int(row["数量"]) for row in exported) == 2
    assert exported[0]["推荐CPU"] == "结果 1：2c；结果 2：8c；结果 3：2c"
    assert exported[0]["CPU数据截止"].count("2026-01-01") == 3


def test_current_resources_follow_each_result_without_replacing_machine_counts():
    first, second = entry(), entry("8c")
    first["当前集群资源"] = {"Total": 12, "cpu": 48, "disk": 2400, "memory": 192}
    second["当前集群资源"] = {"Total": 0, "cpu": 0, "disk": 0, "memory": "0"}
    job, run = context([first, second])
    rows = service.job_rows(job, run)
    assert sum(row["count"] for row in rows) == 2
    assert rows[0]["current_resources"] == {}
    values = [assessment["current_resources"] for assessment in rows[0]["assessments"]]
    assert values == [first["当前集群资源"], second["当前集群资源"]]
    assert any(
        "Total=12" in warning and "画像已识别机器数 2" in warning for warning in rows[0]["warnings"]
    )
    assert all(item["status"] == "success" for item in rows[0]["assessments"])


def test_current_resource_export_keeps_zero_and_all_result_values(monkeypatch):
    first, second = entry(), entry()
    first["当前集群资源"] = {"Total": 12, "cpu": 48, "disk": 2400, "memory": 192}
    second["当前集群资源"] = {"Total": 0, "cpu": 0, "disk": 0, "memory": 0}
    job, run = context([first, second])
    monkeypatch.setattr(
        main.service, "batch_data", lambda *_args: {"rows": service.job_rows(job, run)}
    )
    exported = list(csv.DictReader(io.StringIO(main.export("batch").body.decode("utf-8-sig"))))
    assert exported[0]["当前集群CPU总核数"] == "结果 1：48；结果 2：0"
    job, run = context([second])
    exported = list(csv.DictReader(io.StringIO(main.export("batch").body.decode("utf-8-sig"))))
    assert exported[0]["当前集群CPU总核数"] == "0"


@pytest.mark.parametrize("value", [None, [], False, "bad", -1, float("inf"), "NaN"])
def test_invalid_optional_resource_values_do_not_discard_recommendations(value):
    raw = entry()
    raw["当前集群资源"] = {"Total": 12, "cpu": value, "disk": 2400, "memory": 192}
    job, run = context([raw])
    view = service.job_rows(job, run)[0]["assessments"][0]
    assert job.status == "success" and view["recommendation"]["CPU"] == "2c"
    assert "cpu" not in view["current_resources"]
    assert any("当前集群资源.cpu" in warning for warning in view["warnings"])


def test_legacy_optional_resources_and_malformed_object_remain_readable():
    raw = entry()
    job, run = context([raw])
    assert service.job_rows(job, run)[0]["current_resources"] == {}
    raw["当前集群资源"] = []
    job, run = context([raw])
    row = service.job_rows(job, run)[0]
    assert row["current_resources"] == {}
    assert "当前集群资源必须是对象" in row["warnings"]
    assert row["status"] == "success"


def test_resource_missing_fields_and_fractional_total_produce_quality_warnings():
    raw = entry()
    raw["当前集群资源"] = {"Total": 1.5, "cpu": "48"}
    job, run = context([raw])
    view = service.job_rows(job, run)[0]["assessments"][0]
    assert view["current_resources"] == {"cpu": "48"}
    assert any("Total" in warning for warning in view["warnings"])
    assert "当前集群资源缺少 disk" in view["warnings"]
    assert "当前集群资源缺少 memory" in view["warnings"]
    assert job.status == "success"
