import csv
import io
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import Response
from sqlalchemy import text

from . import config, db, service, overview, schema
from .config import CreateBatch
from .capacity_results import export_assessment_value


@asynccontextmanager
async def lifespan(_app):
    schema.require_current()
    yield


app = FastAPI(title="系统集群容量评估", version="0.1.0", lifespan=lifespan)


def call(fn, *args, **kwargs):
    try:
        return fn(*args, **kwargs)
    except LookupError as exc:
        raise HTTPException(404, str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from exc


@app.get("/api/health")
def health():
    with db.Session() as session:
        session.execute(text("SELECT 1"))
        ready = session.get(db.Gate, 1) is not None
    return {"status": "ok" if ready else "uninitialized"}


@app.get("/api/config")
def settings():
    return {
        "defaults": config.Options().model_dump(),
        "real_enabled": config.upstream_ready(),
        "upstream_source": config.UPSTREAM_SOURCE,
        "environment": config.ENVIRONMENT,
        "storage": "mysql",
    }


@app.get("/api/systems")
def systems():
    return service.systems()


@app.post("/api/batches", status_code=201)
def create(request: CreateBatch):
    return call(service.create_batch, request)


@app.get("/api/system-activity")
def system_activity(mode: str = Query("real", pattern="^(mock|real)$")):
    return overview.activity(mode, service.active_key)


@app.get("/api/runs")
def runs(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    q: str = "",
    status: str = "",
):
    return service.tasks(page, size, q, status)


@app.get("/api/runs/{run_id}")
def run(run_id: str):
    return call(service.run_data, run_id)


@app.get("/api/batches")
def history(
    page: int = Query(1, ge=1), size: int = Query(15, ge=1, le=100), q: str = "", outcome: str = ""
):
    return overview.history(page, size, q, outcome)


@app.get("/api/batches/{batch_id}")
def batch(
    batch_id: str,
    page: int = Query(1, ge=1),
    size: int = Query(15, ge=1, le=100),
    q: str = "",
    status: str = "",
    module: str = "",
    idc: str = "",
    system_id: str = "",
):
    result = call(service.batch_data, batch_id, q, status, module, idc, system_id)
    result["rows"] = result["rows"][(page - 1) * size : page * size]
    return result


@app.post("/api/runs/{run_id}/retry", status_code=201)
def retry(run_id: str):
    return call(service.retry_run, run_id)


@app.get("/api/jobs/{job_id}")
def detail(job_id: str):
    return call(service.detail, job_id)


@app.get("/api/jobs/{job_id}/logs")
def logs(job_id: str, offset: int = Query(0, ge=0), limit: int = Query(50, ge=1, le=100)):
    return call(service.logs, job_id, offset, limit)


def safe_cell(value):
    value = str(value if value is not None else "")
    if value.lstrip().startswith(("=", "+", "-", "@", "\t", "\r")):
        value = "'" + value
    return value


def format_time(value):
    return datetime.fromtimestamp(value, timezone.utc).isoformat() if value else ""


@app.get("/api/batches/{batch_id}/export")
def export(
    batch_id: str,
    q: str = "",
    status: str = "",
    module: str = "",
    idc: str = "",
    system_id: str = "",
    kind: str = "results",
):
    if kind not in ("results", "systems"):
        raise HTTPException(422, "导出类型错误")
    result = call(service.batch_data, batch_id, q, status, module, idc, system_id)
    output = io.StringIO()
    writer = csv.writer(output)
    if kind == "systems":
        writer.writerow(["系统ID", "系统", "状态", "说明", "模式", "系统评估ID", "评估创建时间"])
        for run in result["runs"]:
            writer.writerow(
                [
                    safe_cell(x)
                    for x in [
                        run["system_id"],
                        run["system_name"],
                        run["status"],
                        run["note"],
                        result["mode"],
                        run["id"],
                        format_time(run["created"]),
                    ]
                ]
            )
    else:
        writer.writerow(
            [
                "系统ID",
                "系统",
                "机房",
                "组件",
                "集群名",
                "数量",
                "推荐CPU",
                "推荐内存",
                "推荐磁盘",
                "状态",
                "说明",
                "评估时间",
                "CPU数据截止",
                "内存数据截止",
                "磁盘数据截止",
                "模式",
                "来源执行",
                "历史来源",
                "当前集群机器数（台）",
                "当前集群CPU总核数",
                "当前集群内存总量（GB）",
                "当前集群磁盘总容量（GB）",
            ]
        )
        for row in result["rows"]:
            writer.writerow(
                [
                    safe_cell(x)
                    for x in [
                        row["system_id"],
                        row["system_name"],
                        row["idc"],
                        row["module"],
                        row["cluster"],
                        str(row["count"]),
                        *[
                            export_assessment_value(row, "recommendation", key)
                            for key in ("CPU", "内存", "磁盘")
                        ],
                        row["status"],
                        "; ".join([row["note"], *row["warnings"]]),
                        format_time(row["evaluated_at"]),
                        *[
                            export_assessment_value(row, "last_dates", k)
                            for k in ("CPU使用率", "内存使用率", "Filesystem space available")
                        ],
                        row["mode"],
                        row["job_id"],
                        row["origin_job_id"],
                        *[
                            export_assessment_value(row, "current_resources", key)
                            for key in ("Total", "cpu", "memory", "disk")
                        ],
                    ]
                ]
            )
    return Response(
        "\ufeff" + output.getvalue(),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="capacity-{batch_id[:8]}-{kind}.csv"'
        },
    )
