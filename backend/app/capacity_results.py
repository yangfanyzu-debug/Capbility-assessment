"""Read per-result views from current and legacy capacity snapshots."""

from .parsing import curves, summarize_nodes
from .current_resources import read_current_resources


def assessment_views(result, nodes, stale_days):
    if not result:
        return []
    originals = result.get("raw", {})
    items = result.get("items")
    if items is None:
        # Existing snapshots stored one raw result and remain readable.
        items = [{"index": 1, "spec": result.get("spec", {})}]
    _, identities = summarize_nodes(nodes)
    views = []
    for item in items:
        original = originals[item["index"] - 1] if isinstance(originals, list) else originals
        raw = original if isinstance(original, dict) else {}
        current_resources, warnings = read_current_resources(raw)
        total = current_resources.get("Total")
        if total is not None and identities and float(total) != len(identities):
            warnings.append(
                f"容量接口集群机器数 Total={total} 与画像已识别机器数 {len(identities)} 不一致，请核对来源"
            )
        if isinstance(raw.get("本地集群信息"), list):
            _, other = summarize_nodes(raw["本地集群信息"])
            if identities != other:
                warnings.append("画像与容量接口机器清单不一致")
        else:
            warnings.append("容量接口未提供机器清单，无法核对")
        charts = curves(raw, stale_days) if raw else []
        warnings.extend(warning for chart in charts for warning in chart["warnings"])
        spec = item.get("spec", {})
        views.append(
            {
                "index": item["index"],
                "recommendation": spec,
                "current_resources": current_resources,
                "status": item.get("status", "success" if len(spec) == 3 else "incomplete"),
                "note": item.get("note", ""),
                "warnings": list(dict.fromkeys(warnings)),
                "last_dates": {chart["key"]: chart["last_date"] for chart in charts},
                "charts": charts,
                "reference": raw.get("参照集群") if isinstance(raw.get("参照集群"), str) else None,
                "peers": [value for value in raw.get("同城集群", []) if isinstance(value, str)]
                if isinstance(raw.get("同城集群"), list)
                else [],
            }
        )
    return views


def assessment_summaries(views):
    return [
        {key: value for key, value in view.items() if key not in ("charts", "reference", "peers")}
        for view in views
    ]


def export_assessment_value(row, field, key):
    values = row.get("assessments", [])
    if len(values) > 1:
        return "；".join(
            f"结果 {value['index']}：{_export_value(value.get(field, {}).get(key))}"
            for value in values
        )
    return row.get(field, {}).get(key)


def _export_value(value):
    return "—" if value is None or value == "" else value
