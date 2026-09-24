"""Run only reviewed application migrations against the configured MySQL database."""

from alembic import context
from sqlalchemy import inspect, text

from app.db import Base, TABLE_PREFIX, VERSION_TABLE, engine

MIGRATION_LOCK = f"{TABLE_PREFIX}schema_upgrade"


def include_name(name, kind, _parent_names):
    # Shared MySQL databases may contain tables owned by other applications.
    return kind != "table" or name.startswith(TABLE_PREFIX)


def run_migrations(connection):
    locked = connection.execute(
        text("SELECT GET_LOCK(:name, 30)"), {"name": MIGRATION_LOCK}
    ).scalar_one()
    if locked != 1:
        raise RuntimeError("等待数据库迁移锁超时，请确认没有其他发布任务正在执行")
    try:
        connection.commit()
        existing = set(inspect(connection).get_table_names())
        if VERSION_TABLE not in existing:
            collisions = existing & set(Base.metadata.tables)
            if collisions:
                raise RuntimeError(
                    "目标库已有未纳入版本管理的容量评估表，已停止初始化："
                    + ", ".join(sorted(collisions))
                )
        context.configure(
            connection=connection,
            target_metadata=Base.metadata,
            version_table=VERSION_TABLE,
            compare_type=True,
            include_name=include_name,
        )
        with context.begin_transaction():
            context.run_migrations()
        # MySQL DDL commits itself; commit the version record before releasing the lock.
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.execute(text("SELECT RELEASE_LOCK(:name)"), {"name": MIGRATION_LOCK})
        connection.commit()


provided = context.config.attributes.get("connection")
if provided is not None:
    run_migrations(provided)
else:
    with engine.connect() as managed:
        run_migrations(managed)
