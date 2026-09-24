"""Versioned schema migration and read-only startup verification."""

from pathlib import Path

from alembic import command
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import inspect, select

from .db import Base, Gate, VERSION_TABLE, engine

ALEMBIC_CONFIG = Path(__file__).resolve().parents[1] / "alembic.ini"


def migration_config():
    return Config(str(ALEMBIC_CONFIG))


def expected_revision():
    return ScriptDirectory.from_config(migration_config()).get_current_head()


def current_revision(connection):
    return MigrationContext.configure(
        connection, opts={"version_table": VERSION_TABLE}
    ).get_current_revision()


def require_current(target=None):
    target = target or engine
    with target.connect() as connection:
        current = current_revision(connection)
        expected = expected_revision()
        if current != expected:
            raise RuntimeError(
                f"数据库版本不匹配：当前 {current or '未初始化'}，代码需要 {expected}；"
                "请先运行 python -m app.release"
            )
        missing = set(Base.metadata.tables) - set(inspect(connection).get_table_names())
        if (
            missing
            or connection.execute(select(Gate.id).where(Gate.id == 1)).scalar_one_or_none() is None
        ):
            raise RuntimeError("数据库结构不完整，请检查迁移记录和容量评估表")


def upgrade(target=None):
    target = target or engine
    configuration = migration_config()
    with target.connect() as connection:
        configuration.attributes["connection"] = connection
        command.upgrade(configuration, "head")
    require_current(target)
