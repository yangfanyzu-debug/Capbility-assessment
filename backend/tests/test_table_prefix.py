import pytest

from app import db
from app.migrate_tables import plan_table_rename


def test_every_application_table_has_prefix():
    assert {table.name for table in db.Base.metadata.tables.values()} == {
        db.TABLE_PREFIX + name for name in db.LEGACY_TABLE_NAMES
    }


def test_migration_requires_complete_legacy_schema_and_free_targets():
    legacy = list(db.LEGACY_TABLE_NAMES)
    assert plan_table_rename(legacy + ["other_system_jobs"], legacy) == [
        (name, db.TABLE_PREFIX + name) for name in legacy
    ]
    with pytest.raises(RuntimeError, match="旧表不完整"):
        plan_table_rename(legacy, legacy[:-1])
    with pytest.raises(RuntimeError, match="目标表已存在"):
        plan_table_rename(legacy + ["cap_jobs"], legacy)
    with pytest.raises(RuntimeError, match="无需迁移"):
        plan_table_rename([], [])


def test_legacy_detection_does_not_claim_other_system_tables(monkeypatch):
    class Inspector:
        def get_table_names(self):
            return ["jobs", "system_runs"]

        def get_columns(self, name):
            columns = (
                ["id", "run_id", "status"]
                if name == "jobs"
                else ["id", "system_id", "active_key", "profile"]
            )
            return [{"name": column} for column in columns]

    monkeypatch.setattr(db, "inspect", lambda _: Inspector())
    assert db.find_legacy_tables(object()) == ["system_runs"]

    class OtherInspector(Inspector):
        def get_table_names(self):
            return ["batches", "jobs"]

        def get_columns(self, name):
            columns = db.LEGACY_SIGNATURES[name]
            return [{"name": column} for column in columns]

    monkeypatch.setattr(db, "inspect", lambda _: OtherInspector())
    assert db.find_legacy_tables(object()) == []


def test_initialization_refuses_legacy_tables_before_creating_new_ones(monkeypatch):
    monkeypatch.setattr(db, "find_legacy_tables", lambda _: ["system_runs"])
    monkeypatch.setattr(db.Base.metadata, "create_all", lambda _: pytest.fail("不应创建新的空表"))
    with pytest.raises(RuntimeError, match="请先备份"):
        db.initialize(object())
