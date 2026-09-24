from contextlib import contextmanager
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import (
    JSON,
    Boolean,
    Double,
    Integer,
    String,
    Text,
    create_engine,
    inspect,
    text,
)
from sqlalchemy.dialects.mysql import MEDIUMTEXT
from sqlalchemy.engine import make_url
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker

from .config import DATABASE_URL

TABLE_PREFIX = "cap_"
LEGACY_TABLE_NAMES = (
    "scheduler_gate",
    "batches",
    "system_runs",
    "batch_runs",
    "jobs",
    "request_logs",
)
LEGACY_SIGNATURES = {
    "scheduler_gate": {"id", "revision"},
    "batches": {"id", "created", "mode"},
    "system_runs": {"id", "system_id", "active_key", "profile"},
    "batch_runs": {"batch_id", "run_id"},
    "jobs": {"id", "run_id", "collection_round", "lease_until"},
    "request_logs": {"id", "job_id", "collection_round", "token"},
}
LEGACY_ANCHORS = {"scheduler_gate", "system_runs", "request_logs"}


def now():
    return datetime.now(timezone.utc).timestamp()


def uid():
    return uuid4().hex


class Base(DeclarativeBase):
    pass


# 内网 MySQL 禁用外键，跨表引用（batch_runs / jobs / request_logs）只用普通列表达，
# 引用完整性由应用层保证：父行先 flush 再写子行，且全仓库没有删除语句。
# 引用列必须显式给出 String 长度，否则 MySQL 编译出无长度的 VARCHAR。
class Gate(Base):
    __tablename__ = f"{TABLE_PREFIX}scheduler_gate"
    id: Mapped[int] = mapped_column(primary_key=True)
    revision: Mapped[int] = mapped_column(default=0)


class Batch(Base):
    __tablename__ = f"{TABLE_PREFIX}batches"
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=uid)
    created: Mapped[float] = mapped_column(Double, default=now)
    mode: Mapped[str] = mapped_column(String(16))


class Run(Base):
    __tablename__ = f"{TABLE_PREFIX}system_runs"
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=uid)
    system_id: Mapped[str] = mapped_column(String(100))
    system_name: Mapped[str] = mapped_column(String(255))
    mode: Mapped[str] = mapped_column(String(16))
    environment: Mapped[str] = mapped_column(String(100))
    # NULL permits multiple historical runs; non-NULL uniquely reserves an active system.
    active_key: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    created: Mapped[float] = mapped_column(Double, default=now)
    parent_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    options: Mapped[dict] = mapped_column(JSON)
    profile: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="queued")
    note: Mapped[str] = mapped_column(Text, default="")


class Link(Base):
    __tablename__ = f"{TABLE_PREFIX}batch_runs"
    batch_id: Mapped[str] = mapped_column(String(32), primary_key=True)
    run_id: Mapped[str] = mapped_column(String(32), primary_key=True)


class Job(Base):
    __tablename__ = f"{TABLE_PREFIX}jobs"
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=uid)
    run_id: Mapped[str] = mapped_column(String(32), index=True)
    kind: Mapped[str] = mapped_column(String(20))
    module: Mapped[str] = mapped_column(String(255), default="")
    cluster: Mapped[str] = mapped_column(String(255), default="")
    nodes: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(30), default="queued", index=True)
    note: Mapped[str] = mapped_column(Text, default="")
    collection_round: Mapped[int] = mapped_column(Integer, default=0)
    transport_retry: Mapped[int] = mapped_column(Integer, default=0)
    requests: Mapped[int] = mapped_column(Integer, default=0)
    next_at: Mapped[float] = mapped_column(Double, default=now, index=True)
    token: Mapped[str | None] = mapped_column(String(32), nullable=True)
    lease_until: Mapped[float] = mapped_column(Double, default=0)
    result: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    evaluated_at: Mapped[float | None] = mapped_column(Double, nullable=True)
    origin_job_id: Mapped[str | None] = mapped_column(String(32), nullable=True)


class Log(Base):
    __tablename__ = f"{TABLE_PREFIX}request_logs"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    job_id: Mapped[str] = mapped_column(String(32), index=True)
    started: Mapped[float] = mapped_column(Double)
    finished: Mapped[float | None] = mapped_column(Double, nullable=True)
    http_status: Mapped[int | None] = mapped_column(Integer, nullable=True)
    outcome: Mapped[str] = mapped_column(String(40))
    message: Mapped[str] = mapped_column(Text, default="")
    attempt: Mapped[int] = mapped_column(Integer)
    collection_round: Mapped[int] = mapped_column(Integer)
    token: Mapped[str] = mapped_column(String(32))
    request_payload: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    response_excerpt: Mapped[str | None] = mapped_column(MEDIUMTEXT(), nullable=True)
    response_bytes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    response_truncated: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    error_stage: Mapped[str | None] = mapped_column(String(40), nullable=True)
    error_type: Mapped[str | None] = mapped_column(String(80), nullable=True)


def make_engine(url):
    if not url:
        raise RuntimeError("请先设置 MySQL DATABASE_URL")
    parsed = make_url(url)
    if parsed.drivername != "mysql+pymysql":
        raise ValueError("DATABASE_URL 仅支持 mysql+pymysql")
    return create_engine(parsed, pool_pre_ping=True)


engine = make_engine(DATABASE_URL)
Session = sessionmaker(engine, expire_on_commit=False)


def initialize(target=engine):
    legacy = find_legacy_tables(target)
    if legacy:
        raise RuntimeError(
            f"检测到旧版容量评估表：{', '.join(legacy)}；请先备份并执行 python -m app.migrate_tables"
        )
    Base.metadata.create_all(target)
    _upgrade_request_logs(target)
    with sessionmaker(target).begin() as session:
        if session.get(Gate, 1) is None:
            session.add(Gate(id=1, revision=0))


def _upgrade_request_logs(target):
    """Additive migration for installations created before request evidence was stored."""
    columns = inspect(target).get_columns(Log.__tablename__)
    current = {column["name"] for column in columns}
    definitions = {
        "request_payload": "JSON NULL",
        "response_excerpt": "MEDIUMTEXT NULL",
        "response_bytes": "INTEGER NULL",
        "response_truncated": "BOOLEAN NULL",
        "error_stage": "VARCHAR(40) NULL",
        "error_type": "VARCHAR(80) NULL",
    }
    missing = [(name, ddl) for name, ddl in definitions.items() if name not in current]
    excerpt_type = next(
        (
            column["type"].__class__.__name__.upper()
            for column in columns
            if column["name"] == "response_excerpt"
        ),
        None,
    )
    widen_excerpt = excerpt_type not in (None, "MEDIUMTEXT", "LONGTEXT")
    if not missing and not widen_excerpt:
        return
    quote = target.dialect.identifier_preparer.quote
    with target.begin() as connection:
        for name, ddl in missing:
            connection.execute(
                text(f"ALTER TABLE {quote(Log.__tablename__)} ADD COLUMN {quote(name)} {ddl}")
            )
        if widen_excerpt:
            connection.execute(
                text(
                    f"ALTER TABLE {quote(Log.__tablename__)} "
                    f"MODIFY COLUMN {quote('response_excerpt')} MEDIUMTEXT NULL"
                )
            )


def find_legacy_tables(target):
    """Identify this application's old tables without claiming generic names owned by others."""
    inspector = inspect(target)
    existing = set(inspector.get_table_names())
    found = []
    for name, required in LEGACY_SIGNATURES.items():
        if name in existing:
            columns = {column["name"] for column in inspector.get_columns(name)}
            if required <= columns:
                found.append(name)
    return found if LEGACY_ANCHORS.intersection(found) else []


@contextmanager
def transaction():
    with Session.begin() as session:
        # One short DB mutex serializes scheduling and reservation, never network IO.
        # Acquire the mutex BEFORE any read: a pre-lock consistent read under
        # MySQL REPEATABLE READ could hide the transaction we just waited for.
        from sqlalchemy import update

        result = session.execute(
            update(Gate).where(Gate.id == 1).values(revision=Gate.revision + 1)
        )
        if result.rowcount != 1:
            raise RuntimeError("数据库未初始化，请先运行 python -m app.init_db")
        yield session
