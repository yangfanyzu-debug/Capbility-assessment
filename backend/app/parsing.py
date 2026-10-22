import math
from collections import defaultdict
from datetime import date

SKIP_MODULES = {"微服务", "测试"}
METRICS = {
    "CPU使用率": ("CPU 使用率", "原始值 · 口径待确认"),
    "内存使用率": ("内存使用率", "原始值 · 口径待确认"),
    "Filesystem space available": ("磁盘已用空间每日峰值", "GB"),
}


class InvalidResponse(ValueError):
    pass


# 容量接口使用 code/data 信封；画像接口直接返回业务对象。
# 容量 code 0000 = 采集成功，0001 = 正在采集。
CODE_OK = "0000"
CODE_COLLECTING = "0001"


def unwrap_capacity(body):
    """校验容量接口信封并返回 data 内容。"""
    if not isinstance(body, dict):
        raise InvalidResponse("容量响应必须是 JSON 对象")
    code = body.get("code")
    if code != CODE_OK:
        raise InvalidResponse(f"容量响应 code 非 {CODE_OK}：{str(code)[:80]}")
    data = body.get("data")
    if not isinstance(data, dict):
        raise InvalidResponse(f"容量响应 code={CODE_OK} 但 data 不是对象")
    return data


def parse_profile(body):
    if not isinstance(body, dict):
        raise InvalidResponse("画像响应必须是 JSON 对象")
    topology = body.get("组件拓扑")
    if not isinstance(topology, dict):
        raise InvalidResponse("缺失组件拓扑或拓扑类型错误")
    jobs = []
    for module, clusters in topology.items():
        if not isinstance(clusters, dict):
            jobs.append(
                dict(
                    module=module[:255],
                    cluster="（组件结构异常）",
                    nodes=[],
                    status="failed",
                    note="组件必须是对象",
                )
            )
            continue
        for cluster, nodes in clusters.items():
            status, note = "queued", ""
            if module in SKIP_MODULES:
                status, note = "skipped", "按配置跳过微服务或测试组件"
            elif not isinstance(nodes, list) or any(not isinstance(n, dict) for n in nodes):
                status, note = "failed", "节点清单必须是对象数组"
            elif not nodes:
                status, note = "skipped", "空集群，无可评估机器"
            elif len(module) > 255 or len(cluster) > 255:
                status, note = "failed", "组件或集群名称超过 255 字符上限"
            elif not module.strip() or not cluster.strip():
                status, note = "failed", "组件或集群名称为空"
            jobs.append(
                dict(
                    module=module[:255],
                    cluster=cluster[:255],
                    nodes=nodes if isinstance(nodes, list) else [],
                    status=status,
                    note=note,
                )
            )
    return jobs


def _parse_capacity_entry(entry):
    if not isinstance(entry, dict):
        raise InvalidResponse("评估结果必须是对象")
    spec = entry.get("推荐规格")
    if not isinstance(spec, dict):
        raise InvalidResponse("容量响应缺失推荐规格或规格类型错误")
    normalized = {}
    for key in ("CPU", "内存", "磁盘"):
        value = spec.get(key)
        if (
            isinstance(value, (str, int, float))
            and not isinstance(value, bool)
            and str(value).strip()
            and (not isinstance(value, (int, float)) or math.isfinite(value))
        ):
            normalized[key] = str(value)
    missing = [key for key in ("CPU", "内存", "磁盘") if key not in normalized]
    return {
        "raw": entry,
        "spec": normalized,
        "status": "incomplete" if missing else "success",
        "note": "缺少推荐规格：" + "、".join(missing) if missing else "",
    }


def parse_capacity(body, module):
    """Every item in data[module] belongs to the requested cluster; preserve order and duplicates."""
    if not isinstance(body, dict):
        raise InvalidResponse("容量响应必须是 JSON 对象")
    if body.get("code") == CODE_COLLECTING:
        if body.get("data") not in (None, {}):
            raise InvalidResponse("采集状态与评估正文矛盾")
        return "collecting", str(body.get("msg") or "数据采集中"), None
    data = unwrap_capacity(body)
    if module not in data:
        raise InvalidResponse(f"容量响应缺少请求组件 data.{module}")
    entries = data[module]
    if not isinstance(entries, list):
        raise InvalidResponse(f"容量响应 data.{module} 必须是评估结果数组")
    if not entries:
        raise InvalidResponse(f"容量响应 data.{module} 为空，未返回评估结果")
    items = []
    for index, entry in enumerate(entries, 1):
        try:
            item = _parse_capacity_entry(entry)
        except InvalidResponse as exc:
            if len(entries) == 1:
                raise InvalidResponse(f"容量响应 data.{module}[0]：{exc}") from exc
            item = {"raw": entry, "spec": {}, "status": "failed", "note": str(exc)}
        items.append({**item, "index": index})
    if all(item["status"] == "success" for item in items):
        state = "success"
    elif all(item["status"] == "failed" for item in items):
        state = "failed"
    else:
        state = "incomplete"
    if len(items) == 1:
        note = items[0]["note"]
    else:
        problems = [f"第 {item['index']} 条：{item['note']}" for item in items if item["note"]]
        note = f"返回 {len(items)} 条评估结果，按接口原顺序完整保留"
        if problems:
            note += "；" + "；".join(problems)
    return (
        state,
        note,
        {
            "raw": entries[0] if len(entries) == 1 else entries,
            "spec": items[0]["spec"] if len(items) == 1 else {},
            "items": [
                {key: value for key, value in item.items() if key != "raw"} for item in items
            ],
            "metric_version": "2026-09-20",
        },
    )


def summarize_nodes(nodes):
    groups = defaultdict(lambda: {"count": 0, "warnings": [], "specs": {}})
    seen = {}
    identities = set()
    for node in nodes:
        if not isinstance(node, dict):
            continue
        idc = str(node.get("idc") or "未知机房")
        group = groups[idc]
        ip, host = str(node.get("ip") or "").strip(), str(node.get("hostname") or "").strip()
        identity = f"ip:{ip}" if ip else f"host:{host}" if host else None
        if identity in seen:
            old = seen[identity]
            if old != (idc, host, str(node.get("cpu")), str(node.get("memory"))):
                group["warnings"].append("重复机器信息冲突，数量待核实")
                groups[old[0]]["warnings"].append("重复机器信息冲突，数量待核实")
            continue
        if identity:
            seen[identity] = (idc, host, str(node.get("cpu")), str(node.get("memory")))
            identities.add(identity)
            group["count"] += 1
        else:
            group["warnings"].append("机器身份缺失，数量待核实")
        spec = f"{node.get('cpu', '?')} 核 / {node.get('memory', '?')} GB"
        group["specs"][spec] = group["specs"].get(spec, 0) + 1
    for group in groups.values():
        group["warnings"] = list(dict.fromkeys(group["warnings"]))
    return dict(groups), identities


def curves(raw, stale_days=7):
    data = raw.get("数据") if isinstance(raw, dict) else None
    data = data if isinstance(data, dict) else {}
    output = []
    for key, (label, unit) in METRICS.items():
        pair = data.get(key)
        warnings, points = [], {}
        if (
            not isinstance(pair, list)
            or len(pair) != 2
            or not all(isinstance(x, list) for x in pair)
        ):
            warnings.append("历史数据缺失或格式异常")
        else:
            if len(pair[0]) != len(pair[1]):
                warnings.append("日期和值长度不一致，仅展示可配对项")
            duplicates = set()
            for day, value in zip(*pair):
                try:
                    parsed = date.fromisoformat(day)
                    if parsed.isoformat() != day:
                        raise ValueError()
                except (ValueError, TypeError):
                    warnings.append("存在非法日期，已隔离")
                    continue
                if day in points:
                    duplicates.add(day)
                valid = (
                    isinstance(value, (float, int))
                    and not isinstance(value, bool)
                    and math.isfinite(value)
                    and value >= 0
                )
                points[day] = value if valid else None
                if not valid:
                    warnings.append("存在无效或缺失值，显示断点")
            for day in duplicates:
                points[day] = None
            if duplicates:
                warnings.append("重复日期存在歧义，显示断点")
        ordered = [{"date": k, "value": v} for k, v in sorted(points.items())]
        valid_points = [p for p in ordered if p["value"] is not None]
        last = valid_points[-1]["date"] if valid_points else None
        if last and (date.today() - date.fromisoformat(last)).days > stale_days:
            warnings.append("历史数据已过旧")
        if key != "Filesystem space available":
            warnings.append("使用率数值尺度和聚合口径待确认")
        output.append(
            {
                "key": key,
                "label": label,
                "unit": unit,
                "points": ordered,
                "valid_count": len(valid_points),
                "last_date": last,
                "warnings": list(dict.fromkeys(warnings)),
            }
        )
    return output
