import asyncio

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Index, MetaData, Table
from sqlalchemy.dialects.mysql import dialect
from sqlalchemy.schema import CreateIndex, CreateTable

from app import db, schema, worker
from app.main import app


def test_initial_migration_has_one_prefixed_schema():
    assert schema.expected_revision() == "0001_initial"
    assert schema.VERSION_TABLE == "cap_schema_version"
    assert {table.name for table in db.Base.metadata.tables.values()} == {
        "cap_scheduler_gate",
        "cap_batches",
        "cap_system_runs",
        "cap_batch_runs",
        "cap_jobs",
        "cap_request_logs",
    }


def test_startup_refuses_uninitialized_database_without_writing(monkeypatch):
    class Connection:
        def __enter__(self):
            return self

        def __exit__(self, *_args):
            pass

    class Target:
        def connect(self):
            return Connection()

    monkeypatch.setattr(schema, "current_revision", lambda _connection: None)
    with pytest.raises(RuntimeError, match="未初始化.*app.release"):
        schema.require_current(Target())


def test_api_checks_schema_on_startup(monkeypatch):
    calls = []
    monkeypatch.setattr(schema, "require_current", lambda: calls.append("checked"))
    with TestClient(app) as client:
        assert client.get("/api/config").status_code == 200
    assert calls == ["checked"]


def test_worker_refuses_old_schema_before_polling(monkeypatch):
    def reject():
        raise RuntimeError("数据库版本不匹配")

    monkeypatch.setattr(schema, "require_current", reject)
    with pytest.raises(RuntimeError, match="数据库版本不匹配"):
        asyncio.run(worker.main())


def test_initial_migration_matches_mysql_models(monkeypatch):
    migration = schema.migration_config()
    from alembic.script import ScriptDirectory

    revision = ScriptDirectory.from_config(migration).get_revision("0001_initial").module

    class Collector:
        def __init__(self):
            self.metadata = MetaData()
            self.indexes = []
            self.statements = []

        def get_bind(self):
            return object()

        def create_table(self, name, *columns):
            return Table(name, self.metadata, *columns)

        def create_index(self, name, table, columns):
            self.indexes.append(Index(name, *(self.metadata.tables[table].c[c] for c in columns)))

        def execute(self, statement):
            self.statements.append(statement)

    collector = Collector()
    monkeypatch.setattr(revision, "op", collector)

    class Inspector:
        def get_table_names(self):
            return ["other_system_table"]

    monkeypatch.setattr(revision.sa, "inspect", lambda _bind: Inspector())
    revision.upgrade()
    assert set(collector.metadata.tables) == set(db.Base.metadata.tables)
    for name, table in collector.metadata.tables.items():
        expected = db.Base.metadata.tables[name]
        assert str(CreateTable(table).compile(dialect=dialect())) == str(
            CreateTable(expected).compile(dialect=dialect())
        )
    assert {str(CreateIndex(index).compile(dialect=dialect())) for index in collector.indexes} == {
        str(CreateIndex(index).compile(dialect=dialect()))
        for table in db.Base.metadata.tables.values()
        for index in table.indexes
    }
    assert collector.statements == ["INSERT INTO cap_scheduler_gate (id, revision) VALUES (1, 0)"]

    class CollisionInspector:
        def get_table_names(self):
            return ["cap_jobs"]

    monkeypatch.setattr(revision.sa, "inspect", lambda _bind: CollisionInspector())
    with pytest.raises(RuntimeError, match="目标库已有容量评估表"):
        revision.upgrade()
