"""Validate optional upstream resource totals without replacing topology counts."""

import math

RESOURCE_FIELDS = ("Total", "cpu", "disk", "memory")


def read_current_resources(raw):
    if "当前集群资源" not in raw:
        return {}, []
    body = raw["当前集群资源"]
    if not isinstance(body, dict):
        return {}, ["当前集群资源必须是对象"]
    values, warnings = {}, []
    for key in RESOURCE_FIELDS:
        value = body.get(key)
        if key not in body:
            warnings.append(f"当前集群资源缺少 {key}")
            continue
        try:
            number = float(value)
            valid = (
                isinstance(value, (str, int, float))
                and not isinstance(value, bool)
                and math.isfinite(number)
                and number >= 0
                and (key != "Total" or number.is_integer())
            )
        except (TypeError, ValueError, OverflowError):
            valid = False
        if not valid:
            warnings.append(f"当前集群资源.{key} 必须是非负{'整数' if key == 'Total' else '数值'}")
            continue
        values[key] = value.strip() if isinstance(value, str) else value
    return values, warnings
