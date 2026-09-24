import asyncio

import httpx
import pytest
from fastapi.testclient import TestClient

from app import config, upstream
from app.parsing import parse_capacity, parse_profile
from mock_upstreams.apps import capacity_app, profile_app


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


def test_example_upstream_contract_and_validation():
    profile_client = TestClient(profile_app)
    capacity_client = TestClient(capacity_app)
    profile_response = profile_client.post("/osenv/metadata/profile", json={"systemId": "OQSS"})
    assert profile_response.status_code == 200
    profile = profile_response.json()
    assert profile["基础信息"]["系统名"] == "T外购综合服务系统"
    jobs = parse_profile(profile)
    job = next(item for item in jobs if item["status"] == "queued")
    response = capacity_client.post(
        "/osenv/cap/daily",
        json={"systemId": "OQSS", "module": job["module"], "clusterName": job["cluster"]},
    )
    assert response.status_code == 200
    body = response.json()
    assert list(body["data"]) == [job["module"]]
    assert body["data"][job["module"]][0]["本地集群信息"] == job["nodes"]
    assert parse_capacity(body, job["module"])[0] == "success"
    assert (
        profile_client.post("/osenv/metadata/profile", json={"systemId": "unknown"}).status_code
        == 404
    )
    assert (
        capacity_client.post(
            "/osenv/cap/daily",
            json={"systemId": "OQSS", "module": job["module"], "clusterName": "unknown"},
        ).status_code
        == 404
    )


def test_worker_http_adapter_reaches_example_services(monkeypatch):
    client_type = httpx.AsyncClient
    monkeypatch.setattr(config, "PROFILE_URL", "http://test.local/osenv/metadata/profile")
    monkeypatch.setattr(config, "CAPACITY_URL", "http://test.local/osenv/cap/daily")
    work = {
        "kind": "profile",
        "system_id": "OQSS",
        "module": None,
        "cluster": None,
        "options": {"profile_timeout": 5, "capacity_timeout": 5},
    }
    monkeypatch.setattr(
        upstream.httpx,
        "AsyncClient",
        lambda **kwargs: client_type(transport=httpx.ASGITransport(app=profile_app), **kwargs),
    )
    status, profile = asyncio.run(upstream.fetch(work))
    assert status == 200
    job = next(item for item in parse_profile(profile) if item["status"] == "queued")
    monkeypatch.setattr(
        upstream.httpx,
        "AsyncClient",
        lambda **kwargs: client_type(transport=httpx.ASGITransport(app=capacity_app), **kwargs),
    )
    work.update(kind="capacity", module=job["module"], cluster=job["cluster"])
    status, body = asyncio.run(upstream.fetch(work))
    assert status == 200
    assert parse_capacity(body, job["module"])[0] == "success"
