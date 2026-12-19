from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app import db, service, worker
from app.config import CreateBatch, Options
from app.db import Job, Log, Run
from app.main import app
from app.upstream import UpstreamError
from mock_upstreams.apps import capacity_app, profile_app

PROFILE = {
    "组件拓扑": {"ES": {"cluster": [{"ip": "1", "idc": "A"}, {"ip": "2", "idc": "B"}]}},
}
CAPACITY = {
    "code": "0000",
    "data": {
        "ES": [
            {
                "参照集群": "bpc-kjy-haproxy01",
                "同城集群": ["bpc-nw-haproxy-1", "bpc-kjy-haproxy01"],
                "推荐规格": {"CPU": "2c", "内存": "4G", "磁盘": "20Gb"},
                "本地集群信息": PROFILE["组件拓扑"]["ES"]["cluster"],
                "数据": {},
            }
        ]
    },
}


def create(options=None):
    return service.create_batch(CreateBatch(system_ids=["OQSS"], options=options or Options()))[
        "id"
    ]


def setup_cluster():
    batch_id = create()
    profile = worker.claim()
    worker.finish(profile, body=PROFILE, status=200)
    return batch_id


def test_bad_profile_stops_children(database):
    batch = create()
    work = worker.claim()
    worker.finish(work, body={}, status=200)
    assert worker.claim() is None
    data = service.batch_data(batch)
    assert data["runs"][0]["status"] == "profile_failed"
    assert data["rows"] == [] and not data["active"]


def test_collection_retry_exact_budget_and_spacing(database):
    batch = setup_cluster()
    work = worker.claim()
    start = db.now()
    for attempt in range(6):
        assert work["collection_round"] == attempt
        worker.finish(work, body={"code": "0001", "msg": "采集中"}, status=200, timestamp=start)
        if attempt < 5:
            assert worker.claim(timestamp=start + 599) is None
            work = worker.claim(timestamp=start + 600)
            assert work is not None
            start += 600
    data = service.batch_data(batch)
    assert data["rows"][0]["status"] == "exhausted"
    assert data["rows"][0]["requests"] == 6
    assert not data["active"]
    assert worker.claim(timestamp=start + 9999) is None


def test_success_stops_retry_and_cross_idc_requests_once(database):
    batch = setup_cluster()
    work = worker.claim()
    worker.finish(work, body=CAPACITY, status=200)
    rows = service.batch_data(batch)["rows"]
    assert len(rows) == 2
    assert {r["idc"] for r in rows} == {"A", "B"}
    assert len({r["job_id"] for r in rows}) == 1
    assert worker.claim() is None
    log = service.logs(work["id"])[0]
    assert log["request_payload"] == {
        "systemId": "OQSS",
        "module": "ES",
        "clusterName": "cluster",
    }
    assert '"推荐规格"' in log["response_excerpt"]
    assert log["response_bytes"] > 0 and log["response_truncated"] is False


def test_example_http_responses_flow_into_recommendation_and_curves(database):
    batch = create()
    profile = worker.claim()
    profile_response = TestClient(profile_app).post(
        "/osenv/metadata/profile", json={"systemId": profile["system_id"]}
    )
    worker.finish(profile, body=profile_response.json(), status=profile_response.status_code)
    capacity = worker.claim()
    assert capacity and capacity["kind"] == "capacity"
    capacity_response = TestClient(capacity_app).post(
        "/osenv/cap/daily",
        json={
            "systemId": capacity["system_id"],
            "module": capacity["module"],
            "clusterName": capacity["cluster"],
        },
    )
    worker.finish(capacity, body=capacity_response.json(), status=capacity_response.status_code)
    rows = service.detail(capacity["id"])["rows"]
    assert rows and all(
        assessment["recommendation"]["CPU"] == "2c"
        for row in rows
        for assessment in row["assessments"]
    )
    assert all(
        any(chart["valid_count"] > 0 for chart in assessment["charts"])
        for assessment in service.detail(capacity["id"])["assessments"]
    )
    assert service.logs(capacity["id"])[0]["outcome"] == "success"
    assert service.batch_data(batch)["counts"]["success"] == 1


def test_wrong_capacity_module_is_logged_as_validation_failure(database):
    setup_cluster()
    work = worker.claim()
    worker.finish(
        work,
        body={"code": "0000", "data": {"NGINX": [{"推荐规格": {"CPU": "2c"}}]}},
        status=200,
    )
    assert service.detail(work["id"])["rows"][0]["status"] == "failed"
    assert service.logs(work["id"])[0]["error_stage"] == "validation"


def test_technical_errors_separate_from_collection(database):
    batch = setup_cluster()
    start = db.now()
    for attempt, delay in enumerate([30, 60, 0]):
        work = worker.claim(timestamp=start)
        assert work["collection_round"] == 0
        worker.finish(work, error=UpstreamError("HTTP error", 503, True), timestamp=start)
        if delay:
            assert worker.claim(timestamp=start + delay - 1) is None
            start += delay
    row = service.batch_data(batch)["rows"][0]
    assert row["requests"] == 3 and row["status"] == "failed"
    assert row["collection_round"] == 0


def test_concurrent_creation_reuses_running_system(database):
    with ThreadPoolExecutor(max_workers=2) as pool:
        batches = list(pool.map(lambda _: create(), range(2)))
    ids = [service.batch_data(b)["runs"][0]["id"] for b in batches]
    assert ids[0] == ids[1]
    with db.Session() as session:
        assert len(list(session.scalars(select(Job)))) == 1


def test_completed_run_is_new_and_history_immutable(database):
    first = setup_cluster()
    worker.finish(worker.claim(), body=CAPACITY, status=200)
    old_id = service.batch_data(first)["runs"][0]["id"]
    second = create()
    assert service.batch_data(second)["runs"][0]["id"] != old_id
    assert service.batch_data(second)["rows"] == []
    assert service.batch_data(first)["rows"][0]["recommendation"]["CPU"] == "2c"


def test_manual_retry_keeps_old_logs_and_result(database):
    first = setup_cluster()
    work = worker.claim()
    worker.finish(work, body={"code": "0099", "msg": "未知状态"}, status=200)
    old = service.batch_data(first)
    new = service.retry_run(old["runs"][0]["id"])["id"]
    assert service.batch_data(first)["rows"][0]["status"] == "failed"
    assert service.batch_data(new)["rows"][0]["status"] == "queued"
    assert service.batch_data(new)["rows"][0]["requests"] == 0
    assert service.logs(work["id"])[0]["outcome"] == "failed"


def test_expired_lease_cannot_overwrite_recovery(database):
    batch = setup_cluster()
    old_work = worker.claim()
    future = db.now() + 200
    assert worker.claim(timestamp=future) is None
    new_work = worker.claim(timestamp=future + 30)
    assert new_work and new_work["token"] != old_work["token"]
    assert worker.finish(old_work, body=CAPACITY, status=200) is False
    assert worker.finish(new_work, body=CAPACITY, status=200) is True
    assert service.batch_data(batch)["rows"][0]["status"] == "success"
    assert any(log["outcome"] == "interrupted" for log in service.logs(old_work["id"]))


def test_concurrency_global_and_waits_free_slots(database):
    create(Options(capacity_concurrency=1))
    profile = worker.claim()
    multi = {"组件拓扑": {"ES": {"a": [{"ip": "1"}], "b": [{"ip": "2"}]}}}
    worker.finish(profile, body=multi, status=200)
    first = worker.claim()
    assert worker.claim() is None
    worker.finish(first, body={"code": "0001", "msg": "采集中"}, status=200)
    second = worker.claim()
    assert second and second["cluster"] != first["cluster"]


def test_http_error_msg_never_treated_as_collecting(database):
    batch = setup_cluster()
    work = worker.claim()
    worker.finish(work, error=UpstreamError("HTTP 403", 403, False))
    assert service.batch_data(batch)["rows"][0]["status"] == "failed"
    assert service.logs(work["id"])[0]["error_stage"] == "request"


def test_export_filter_and_formula_safety(database):
    batch = create()
    worker.finish(
        worker.claim(),
        body={"组件拓扑": {"ES": {"=danger": [{"ip": "1", "idc": "A"}], "other": [{"ip": "2"}]}}},
        status=200,
    )
    client = TestClient(app)
    response = client.get(f"/api/batches/{batch}/export?q=danger")
    assert response.status_code == 200
    assert "'=danger" in response.text and "other" not in response.text
    assert "real" in response.text
    assert client.get(f"/api/batches/{batch}?page=0").status_code == 422


def test_real_mode_disabled_and_unknown_system(database, monkeypatch):
    from app import config

    client = TestClient(app)
    assert client.post("/api/batches", json={"system_ids": ["bad"]}).status_code == 409
    assert (
        client.post("/api/batches", json={"system_ids": ["OQSS"], "mode": "mock"}).status_code
        == 422
    )
    monkeypatch.setattr(config, "REAL_ENABLED", False)
    assert client.post("/api/batches", json={"system_ids": ["OQSS"]}).status_code == 409


def test_retry_profile_failure_can_discover_clusters(database):
    first = create()
    worker.finish(worker.claim(), body={}, status=200)
    second = service.retry_run(service.batch_data(first)["runs"][0]["id"])["id"]
    job = worker.claim()
    assert job["kind"] == "profile"
    worker.finish(job, body=PROFILE, status=200)
    assert len(service.batch_data(second)["rows"]) == 2


def test_empty_topology_and_skipped_modules(database):
    batch = create()
    worker.finish(
        worker.claim(),
        body={"组件拓扑": {"微服务": {"svc": [{"replica": 3}]}, "测试": {"test": []}}},
        status=200,
    )
    assert worker.claim() is None
    data = service.batch_data(batch)
    assert data["runs"][0]["status"] == "empty" and data["counts"]["skipped"] == 2


def test_historical_mock_job_cannot_retry_or_block_http_jobs(database):
    with db.transaction() as session:
        old = Run(
            system_id="AQYY",
            system_name="历史模拟系统",
            mode="mock",
            environment="local",
            active_key=service.active_key("AQYY", "mock"),
            options=Options().model_dump(),
            status="running",
        )
        session.add(old)
        session.flush()
        session.add(
            Job(run_id=old.id, kind="profile", status="running", lease_until=db.now() + 100)
        )
        old_id = old.id
    with pytest.raises(ValueError, match="历史模拟"):
        service.retry_run(old_id)
    create(Options(profile_concurrency=1))
    work = worker.claim()
    assert work and work["mode"] == "real" and work["system_id"] == "OQSS"


def test_topology_failure_not_retried_as_capacity(database):
    batch = create()
    worker.finish(
        worker.claim(),
        body={"组件拓扑": {"ES": {"bad": None}}},
        status=200,
    )
    run_id = service.batch_data(batch)["runs"][0]["id"]
    with pytest.raises(ValueError, match="拓扑"):
        service.retry_run(run_id)
    assert worker.claim() is None


def test_changed_endpoint_cannot_execute_old_task(database, monkeypatch):
    from app import config

    create()
    monkeypatch.setattr(config, "CAPACITY_URL", "http://changed.local")
    assert worker.claim() is None


def test_mysql_schema_compiles():
    from sqlalchemy.schema import CreateTable
    from sqlalchemy.dialects.mysql import dialect

    for table in db.Base.metadata.sorted_tables:
        statement = str(CreateTable(table).compile(dialect=dialect()))
        assert table.name.startswith(db.TABLE_PREFIX)
        assert "CREATE TABLE" in statement
        # 内网 MySQL 禁用外键，模型里不得再声明 ForeignKey
        assert "FOREIGN KEY" not in statement


def test_database_engine_requires_mysql():
    with pytest.raises(RuntimeError, match="MySQL"):
        db.make_engine("")
    with pytest.raises(ValueError, match=r"mysql\+pymysql"):
        db.make_engine("postgresql://example:example@127.0.0.1/test")


def test_mutex_acquired_before_consistent_read(database):
    from sqlalchemy import event

    statements = []

    def before_execute(connection, cursor, statement, parameters, context, executemany):
        statements.append(statement)

    event.listen(database, "before_cursor_execute", before_execute)
    try:
        create()
    finally:
        event.remove(database, "before_cursor_execute", before_execute)
    assert statements[0].startswith("UPDATE cap_scheduler_gate")


def test_invalid_optional_reference_fields_do_not_break_details(database):
    setup_cluster()
    work = worker.claim()
    body = {
        **CAPACITY,
        "data": {
            "ES": [{**CAPACITY["data"]["ES"][0], "参照集群": {"bad": "value"}, "同城集群": None}]
        },
    }
    worker.finish(work, body=body, status=200)
    detail = service.detail(work["id"])
    assert detail["reference"] is None and detail["peers"] == []


def test_mysql_schedule_timestamps_use_double_precision():
    from sqlalchemy.schema import CreateTable
    from sqlalchemy.dialects.mysql import dialect

    statement = str(CreateTable(Job.__table__).compile(dialect=dialect()))
    assert "next_at DOUBLE" in statement
    assert "lease_until DOUBLE" in statement


def test_mysql_response_excerpt_uses_mediumtext():
    from sqlalchemy.dialects.mysql import dialect
    from sqlalchemy.schema import CreateTable

    statement = str(CreateTable(Log.__table__).compile(dialect=dialect()))
    assert "response_excerpt MEDIUMTEXT" in statement


def test_database_release_is_idempotent(database):
    from sqlalchemy import inspect

    from app import schema

    schema.upgrade(database)
    schema.require_current(database)
    assert inspect(database).get_columns("cap_request_logs")
    with database.connect() as connection:
        assert schema.current_revision(connection) == schema.expected_revision()


def test_multiple_capacity_results_share_one_job_and_keep_every_result(database):
    batch = setup_cluster()
    work = worker.claim()
    first = CAPACITY["data"]["ES"][0]
    second = {**first, "推荐规格": {"CPU": "8c", "内存": "16G", "磁盘": "80G"}}
    worker.finish(work, body={"code": "0000", "data": {"ES": [first, second, first]}}, status=200)
    data = service.batch_data(batch)
    assert data["counts"]["success"] == 1 and not data["active"]
    assert len(data["rows"]) == 2 and sum(row["count"] for row in data["rows"]) == 2
    assert all(row["assessment_count"] == 3 for row in data["rows"])
    detail = service.detail(work["id"])
    assert [item["recommendation"]["CPU"] for item in detail["assessments"]] == ["2c", "8c", "2c"]
    assert "3 条" in service.logs(work["id"])[0]["message"]
    assert worker.claim() is None
