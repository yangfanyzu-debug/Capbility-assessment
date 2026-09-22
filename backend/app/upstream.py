import asyncio
import copy
import json
import math
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

import httpx

from . import config


def reject_constant(value):
    raise ValueError("非法数值常量")


class UpstreamError(Exception):
    def __init__(
        self,
        message,
        status=None,
        retryable=False,
        retry_after=0,
        *,
        response_excerpt=None,
        response_bytes=None,
        response_truncated=False,
        error_stage="request",
        error_type="UpstreamError",
    ):
        super().__init__(message)
        self.status = status
        self.retryable = retryable
        self.retry_after = retry_after
        self.response_excerpt = response_excerpt
        self.response_bytes = response_bytes
        self.response_truncated = response_truncated
        self.error_stage = error_stage
        self.error_type = error_type


def request_payload(work):
    payload = {"systemId": work["system_id"]}
    if work["kind"] == "capacity":
        payload.update(module=work["module"], clusterName=work["cluster"])
    return payload


def response_evidence(value):
    if isinstance(value, (bytes, bytearray)):
        raw = bytes(value)
    else:
        raw = json.dumps(value, ensure_ascii=False, indent=2).encode()
    limit = config.LOG_RESPONSE_EXCERPT_BYTES
    return raw[:limit].decode("utf-8", errors="replace"), len(raw), len(raw) > limit


async def read_bounded(response):
    content = bytearray()
    async for chunk in response.aiter_bytes():
        content.extend(chunk)
        if len(content) > config.MAX_RESPONSE_BYTES:
            excerpt, response_bytes, truncated = response_evidence(content)
            raise UpstreamError(
                "响应超过 10 MiB 上限",
                response.status_code,
                retryable=response.status_code == 429 or response.status_code >= 500,
                response_excerpt=excerpt,
                response_bytes=response_bytes,
                response_truncated=truncated,
                error_stage="read",
                error_type="ResponseTooLarge",
            )
    return content


def mock_response(work):
    """内置模拟响应，与上游同为 {code, data} 信封。

    示例 JSON 文件保存的是完整信封（形如 {"code": "0000", "data": {...}}），
    因此改写业务字段时要走 body["data"]。
    """
    scenario = work["options"]["scenario"]
    if work["kind"] == "profile":
        if scenario == "profile_error":
            return {"code": "0000", "data": {}}
        profile = json.loads(
            (config.ROOT / "osenv-metadata-profile-response.sample.json").read_text()
        )
        profile["data"]["基础信息"]["系统名"] = work["system_name"]
        return profile
    if scenario == "timeout":
        raise UpstreamError(
            "模拟请求超时", retryable=True, error_stage="read", error_type="Timeout"
        )
    if scenario == "malformed":
        return ["模拟错误结构"]
    if scenario == "exhausted" or (scenario == "collecting" and work["collection_round"] < 2):
        return {"code": "0001", "msg": "模拟数据采集中"}
    if scenario == "mixed":
        if work["module"] == "ES" and work["collection_round"] < 1:
            return {"code": "0001", "msg": "模拟数据采集中"}
        if work["module"] == "MYSQL":
            raise UpstreamError(
                "模拟上游 503",
                status=503,
                retryable=True,
                error_stage="http",
                error_type="HTTPError",
            )
    body = json.loads((config.ROOT / "osenv-cap-daily-response.sample.json").read_text())
    body["data"]["本地集群信息"] = copy.deepcopy(work["nodes"])
    if scenario == "incomplete" or (scenario == "mixed" and work["module"] == "KAFKA"):
        body["data"]["推荐规格"].pop("磁盘", None)
    return body


async def fetch(work):
    if work["mode"] == "mock":
        await asyncio.sleep(0.12)
        return 200, mock_response(work)
    url = config.PROFILE_URL if work["kind"] == "profile" else config.CAPACITY_URL
    payload = request_payload(work)
    timeout = work["options"][work["kind"] + "_timeout"]
    try:
        # asyncio.timeout bounds total duration, including slow streaming responses.
        async with asyncio.timeout(timeout):
            async with httpx.AsyncClient(timeout=timeout, follow_redirects=False) as client:
                async with client.stream("POST", url, json=payload) as response:
                    if response.status_code != 200:
                        content = await read_bounded(response)
                        excerpt, response_bytes, truncated = response_evidence(content)
                        retry_after = 0
                        value = response.headers.get("retry-after", "")
                        if response.status_code == 429 and value:
                            try:
                                retry_after = max(0, float(value))
                                if not math.isfinite(retry_after):
                                    retry_after = 0
                            except ValueError:
                                try:
                                    retry_after = max(
                                        0,
                                        (
                                            parsedate_to_datetime(value)
                                            - datetime.now(timezone.utc)
                                        ).total_seconds(),
                                    )
                                except (TypeError, ValueError, OverflowError):
                                    pass
                        raise UpstreamError(
                            f"上游 HTTP {response.status_code}",
                            response.status_code,
                            response.status_code == 429 or response.status_code >= 500,
                            retry_after,
                            response_excerpt=excerpt,
                            response_bytes=response_bytes,
                            response_truncated=truncated,
                            error_stage="http",
                            error_type="HTTPError",
                        )
                    content = await read_bounded(response)
                    try:
                        body = json.loads(content, parse_constant=reject_constant)
                    except (ValueError, UnicodeDecodeError):
                        excerpt, response_bytes, truncated = response_evidence(content)
                        raise UpstreamError(
                            "上游返回非法 JSON",
                            response.status_code,
                            response_excerpt=excerpt,
                            response_bytes=response_bytes,
                            response_truncated=truncated,
                            error_stage="decode",
                            error_type="InvalidJSON",
                        ) from None
                    return response.status_code, body
    except (httpx.TimeoutException, TimeoutError):
        raise UpstreamError(
            "上游请求超时", retryable=True, error_stage="read", error_type="Timeout"
        ) from None
    except httpx.RequestError:
        raise UpstreamError(
            "上游网络连接异常",
            retryable=True,
            error_stage="connect",
            error_type="NetworkError",
        ) from None
