"""Explicit one-time MySQL table rename for installations using unprefixed names."""

import argparse

from sqlalchemy import inspect

from .db import LEGACY_TABLE_NAMES, TABLE_PREFIX, engine, find_legacy_tables


def plan_table_rename(existing, legacy):
    expected = set(LEGACY_TABLE_NAMES)
    if not legacy:
        raise RuntimeError("未发现本项目的旧表，无需迁移")
    if set(legacy) != expected:
        missing = expected - set(legacy)
        raise RuntimeError(f"旧表不完整，停止迁移；缺少：{', '.join(sorted(missing))}")
    targets = {TABLE_PREFIX + name for name in expected}
    collisions = targets & set(existing)
    if collisions:
        raise RuntimeError(f"目标表已存在，停止迁移：{', '.join(sorted(collisions))}")
    return [(name, TABLE_PREFIX + name) for name in LEGACY_TABLE_NAMES]


def main():
    parser = argparse.ArgumentParser(description="将旧版容量评估表统一改名为 cap_ 前缀")
    parser.add_argument("--apply", action="store_true", help="执行改名；不传时只预览")
    args = parser.parse_args()
    existing = inspect(engine).get_table_names()
    pairs = plan_table_rename(existing, find_legacy_tables(engine))
    for old, new in pairs:
        print(f"{old} -> {new}")
    if not args.apply:
        print("预览完成。备份数据库并停止 API/Worker 后，使用 --apply 执行。")
        return
    quote = engine.dialect.identifier_preparer.quote
    statement = "RENAME TABLE " + ", ".join(f"{quote(old)} TO {quote(new)}" for old, new in pairs)
    with engine.begin() as connection:
        connection.exec_driver_sql(statement)
    print("表改名完成；请运行 python -m app.init_db 检查并补齐结构。")


if __name__ == "__main__":
    main()
