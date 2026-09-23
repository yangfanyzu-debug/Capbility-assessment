import asyncio

import httpx
import pytest

from app import config, upstream
from app.parsing import parse_capacity, parse_profile


def call_with_transport(monkeypatch, handler, kind="capacity"):
    client_type = httpx.AsyncClient
    transport = httpx.MockTransport(handler)
    monkeypatch.setattr(
        upstream.httpx, "AsyncClient", lambda **kwargs: client_type(transport=transport, **kwargs)
    )
    monkeypatch.setattr(config, "CAPACITY_URL", "http://test.local/capacity")
    monkeypatch.setattr(config, "PROFILE_URL", "http://test.local/profile")
    work = {
        "kind": kind,
        "system_id": "A",
        "module": "ES",
        "cluster": "cluster-a",
        "mode": "real",
        "options": {"capacity_timeout": 1, "profile_timeout": 1},
    }
    return asyncio.run(upstream.fetch(work))


def test_real_transport_uses_cluster_request_fields(monkeypatch):
    def handler(request):
        import json

        assert json.loads(request.content) == {
            "systemId": "A",
            "module": "ES",
            "clusterName": "cluster-a",
        }
        return httpx.Response(200, json={"code": "0001", "msg": "采集中"})

    assert call_with_transport(monkeypatch, handler) == (200, {"code": "0001", "msg": "采集中"})


def test_non_200_msg_is_error_and_retry_after_respected(monkeypatch):
    with pytest.raises(upstream.UpstreamError) as caught:
        call_with_transport(
            monkeypatch,
            lambda r: httpx.Response(
                429, json={"code": "0001", "msg": "采集中"}, headers={"Retry-After": "90"}
            ),
        )
    assert caught.value.status == 429 and caught.value.retryable and caught.value.retry_after == 90
    assert '"msg":"采集中"' in caught.value.response_excerpt.replace(" ", "")
    assert caught.value.error_stage == "http"


@pytest.mark.parametrize("content", [b"<html>error</html>", b'{"CPU": NaN}'])
def test_invalid_json_is_not_retryable_collecting(monkeypatch, content):
    with pytest.raises(upstream.UpstreamError) as caught:
        call_with_transport(monkeypatch, lambda r: httpx.Response(200, content=content))
    assert not caught.value.retryable


def test_response_size_limit(monkeypatch):
    monkeypatch.setattr(config, "MAX_RESPONSE_BYTES", 4)
    with pytest.raises(upstream.UpstreamError, match="上限"):
        call_with_transport(monkeypatch, lambda r: httpx.Response(200, content=b'{"long":1}'))


def test_oversized_server_error_remains_retryable(monkeypatch):
    monkeypatch.setattr(config, "MAX_RESPONSE_BYTES", 4)
    with pytest.raises(upstream.UpstreamError, match="上限") as caught:
        call_with_transport(monkeypatch, lambda r: httpx.Response(503, content=b"too-large"))
    assert caught.value.status == 503 and caught.value.retryable


def test_total_timeout(monkeypatch):
    async def handler(request):
        await asyncio.sleep(1.5)
        return httpx.Response(200, json={})

    with pytest.raises(upstream.UpstreamError, match="超时") as caught:
        call_with_transport(monkeypatch, handler)
    assert caught.value.retryable


def test_mock_responses_follow_current_samples():
    profile = upstream.mock_response(
        {"kind": "profile", "options": {"scenario": "success"}, "system_name": "测试系统"}
    )
    assert profile["基础信息"]["系统名"] == "测试系统"
    assert any(job["status"] == "queued" for job in parse_profile(profile))

    nodes = [{"ip": "1", "hostname": "host-a", "idc": "A"}]
    work = {
        "kind": "capacity",
        "options": {"scenario": "success"},
        "module": "ES",
        "nodes": nodes,
        "collection_round": 0,
    }
    body = upstream.mock_response(work)
    assert list(body["data"]) == ["ES"]
    assert body["data"]["ES"][0]["本地集群信息"] == nodes
    assert parse_capacity(body, "ES")[0] == "success"
    assert (
        parse_capacity(
            upstream.mock_response({**work, "options": {"scenario": "incomplete"}}), "ES"
        )[0]
        == "incomplete"
    )
