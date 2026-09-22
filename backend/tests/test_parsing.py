import pytest

from app.parsing import InvalidResponse, curves, parse_capacity, parse_profile, summarize_nodes


def test_profile_isolation_and_skips():
    items = parse_profile(
        {
            "code": "0000",
            "data": {
                "组件拓扑": {
                    "ES": {"valid": [{"ip": "1"}], "broken": None},
                    "微服务": {"svc": [{"replica": 4}]},
                    "测试": {"test": []},
                }
            },
        }
    )
    assert [x["status"] for x in items] == ["queued", "failed", "skipped", "skipped"]
    with pytest.raises(InvalidResponse):
        parse_profile({"code": "0001", "msg": "失败"})
    assert parse_profile({"code": "0000", "data": {"组件拓扑": {}}}) == []


@pytest.mark.parametrize(
    "body",
    [
        {"code": "0001", "msg": "采集中"},
        {"code": "0001"},
    ],
)
def test_collecting_formats(body):
    assert parse_capacity(body)[0] == "collecting"


@pytest.mark.parametrize(
    "body",
    [
        [],
        {},
        {"code": "0099"},
        {"code": "0001", "data": {"推荐规格": {}}},
        {"code": "0000"},
        {"code": "0000", "data": []},
    ],
)
def test_bad_capacity_is_not_success(body):
    with pytest.raises(InvalidResponse):
        parse_capacity(body)


def test_incomplete_spec_not_collecting():
    state, note, result = parse_capacity(
        {
            "code": "0000",
            "data": {"推荐规格": {"CPU": "2c", "内存": "4G"}, "数据": {}},
        }
    )
    assert state == "incomplete" and "磁盘" in note
    assert result["spec"] == {"CPU": "2c", "内存": "4G"}


def test_node_dedup_and_identity_conflicts():
    groups, ids = summarize_nodes(
        [
            {"ip": "1", "idc": "A"},
            {"ip": "1", "idc": "B"},
            {"hostname": "h", "idc": "A"},
            {"idc": "A"},
        ]
    )
    assert len(ids) == 2
    assert groups["A"]["count"] == 2
    assert groups["B"]["count"] == 0
    assert groups["A"]["warnings"] and groups["B"]["warnings"]


def test_curve_pairing_duplicates_and_invalid_values():
    result = curves(
        {
            "数据": {
                "CPU使用率": [
                    ["2026-01-03", "2026-01-01", "bad", "2026-01-03", "2026-01-04"],
                    [0.2, 0.1, 20, 0.3, float("nan"), 8],
                ]
            }
        }
    )
    cpu = result[0]
    assert cpu["points"] == [
        {"date": "2026-01-01", "value": 0.1},
        {"date": "2026-01-03", "value": None},
        {"date": "2026-01-04", "value": None},
    ]
    assert cpu["valid_count"] == 1
    assert any("长度" in x for x in cpu["warnings"])
    assert result[2]["unit"] == "GB" and "已用" in result[2]["label"]
