"""Create the fresh capacity assessment schema.

Revision ID: 0001_initial
Revises:
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    existing = set(sa.inspect(op.get_bind()).get_table_names())
    tables = {
        "cap_scheduler_gate",
        "cap_batches",
        "cap_system_runs",
        "cap_batch_runs",
        "cap_jobs",
        "cap_request_logs",
    }
    collisions = existing & tables
    if collisions:
        raise RuntimeError(
            "目标库已有容量评估表，按全新项目初始化已停止：" + ", ".join(sorted(collisions))
        )

    op.create_table(
        "cap_scheduler_gate",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("revision", sa.Integer(), nullable=False),
    )
    op.execute("INSERT INTO cap_scheduler_gate (id, revision) VALUES (1, 0)")
    op.create_table(
        "cap_batches",
        sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("created", sa.Double(), nullable=False),
        sa.Column("mode", sa.String(16), nullable=False),
    )
    op.create_table(
        "cap_system_runs",
        sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("system_id", sa.String(100), nullable=False),
        sa.Column("system_name", sa.String(255), nullable=False),
        sa.Column("mode", sa.String(16), nullable=False),
        sa.Column("environment", sa.String(100), nullable=False),
        sa.Column("active_key", sa.String(64), unique=True),
        sa.Column("created", sa.Double(), nullable=False),
        sa.Column("parent_id", sa.String(32)),
        sa.Column("options", sa.JSON(), nullable=False),
        sa.Column("profile", sa.JSON()),
        sa.Column("status", sa.String(30), nullable=False),
        sa.Column("note", sa.Text(), nullable=False),
    )
    op.create_table(
        "cap_batch_runs",
        sa.Column("batch_id", sa.String(32), primary_key=True),
        sa.Column("run_id", sa.String(32), primary_key=True),
    )
    op.create_table(
        "cap_jobs",
        sa.Column("id", sa.String(32), primary_key=True),
        sa.Column("run_id", sa.String(32), nullable=False),
        sa.Column("kind", sa.String(20), nullable=False),
        sa.Column("module", sa.String(255), nullable=False),
        sa.Column("cluster", sa.String(255), nullable=False),
        sa.Column("nodes", sa.JSON(), nullable=False),
        sa.Column("status", sa.String(30), nullable=False),
        sa.Column("note", sa.Text(), nullable=False),
        sa.Column("collection_round", sa.Integer(), nullable=False),
        sa.Column("transport_retry", sa.Integer(), nullable=False),
        sa.Column("requests", sa.Integer(), nullable=False),
        sa.Column("next_at", sa.Double(), nullable=False),
        sa.Column("token", sa.String(32)),
        sa.Column("lease_until", sa.Double(), nullable=False),
        sa.Column("result", sa.JSON()),
        sa.Column("evaluated_at", sa.Double()),
        sa.Column("origin_job_id", sa.String(32)),
    )
    op.create_index("ix_cap_jobs_run_id", "cap_jobs", ["run_id"])
    op.create_index("ix_cap_jobs_status", "cap_jobs", ["status"])
    op.create_index("ix_cap_jobs_next_at", "cap_jobs", ["next_at"])
    op.create_table(
        "cap_request_logs",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("job_id", sa.String(32), nullable=False),
        sa.Column("started", sa.Double(), nullable=False),
        sa.Column("finished", sa.Double()),
        sa.Column("http_status", sa.Integer()),
        sa.Column("outcome", sa.String(40), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("attempt", sa.Integer(), nullable=False),
        sa.Column("collection_round", sa.Integer(), nullable=False),
        sa.Column("token", sa.String(32), nullable=False),
        sa.Column("request_payload", sa.JSON()),
        sa.Column("response_excerpt", mysql.MEDIUMTEXT()),
        sa.Column("response_bytes", sa.Integer()),
        sa.Column("response_truncated", sa.Boolean()),
        sa.Column("error_stage", sa.String(40)),
        sa.Column("error_type", sa.String(80)),
    )
    op.create_index("ix_cap_request_logs_job_id", "cap_request_logs", ["job_id"])


def downgrade():
    raise RuntimeError("初始建表迁移不提供自动删表回滚；请恢复数据库备份")
