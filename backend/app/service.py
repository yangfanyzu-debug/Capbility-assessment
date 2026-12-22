import hashlib
import json

from sqlalchemy import func, or_, select
from sqlalchemy.orm import load_only

from . import config, db
from .capacity_results import assessment_views, assessment_summaries
from .db import Batch, Job, Link, Log, Run
from .parsing import summarize_nodes
from .overview import summary
from .upstream import request_payload, response_evidence


def systems():
    return json.loads((config.ROOT / "systems.json").read_text())


def active_key(system_id, mode):
    namespace = (
        f"{config.ENVIRONMENT}|{mode}|{config.PROFILE_URL}|{config.CAPACITY_URL}|{system_id}"
    )
    if config.UPSTREAM_SOURCE != "production":
        namespace += f"|{config.UPSTREAM_SOURCE}"
    return hashlib.sha256(namespace.encode()).hexdigest()


def create_batch(request):
    catalog = {x["系统ID"]: x for x in systems()}
    ids = list(dict.fromkeys(request.system_ids))
    if any(i not in catalog for i in ids):
        raise ValueError("包含未知系统 ID")
    if not config.upstream_ready():
        raise ValueError("接口评估需要 MySQL、两个接口地址及 ENABLE_REAL_MODE=true")
    reused = []
    run_ids = []
    with db.transaction() as session:
        batch = Batch(mode="real")
        session.add(batch)
        session.flush()
        for sid in ids:
            key = active_key(sid, "real")
            run = session.scalar(select(Run).where(Run.active_key == key))
            if run:
                reused.append(sid)
            else:
                run = Run(
                    system_id=sid,
                    system_name=catalog[sid]["系统名称"],
                    mode="real",
                    environment=config.ENVIRONMENT,
                    active_key=key,
                    options={
                        **request.options.model_dump(),
                        "_source_key": key,
                        "_upstream_source": config.UPSTREAM_SOURCE,
                    },
                )
                session.add(run)
                session.flush()
                session.add(Job(run_id=run.id, kind="profile"))
            run_ids.append(run.id)
            session.add(Link(batch_id=batch.id, run_id=run.id))
        return {"id": batch.id, "reused": reused, "run_ids": run_ids}


def retry_run(run_id):
    with db.transaction() as session:
        old = session.get(Run, run_id)
        if not old:
            raise LookupError("系统评估不存在")
        if old.environment != config.ENVIRONMENT:
            raise ValueError("不能跨环境重试")
        if old.mode != "real":
            raise ValueError("历史模拟任务仅可查看，请重新发起接口评估")
        key = active_key(old.system_id, old.mode)
        if old.options.get("_source_key", key) != key:
            raise ValueError("接口配置已变化，请重新完整评估")
        if not config.upstream_ready():
            raise ValueError("接口评估未启用")
        if session.scalar(select(Run).where(Run.active_key == key)):
            raise ValueError("该系统已有活跃评估，请查看现有任务")
        jobs = list(session.scalars(select(Job).where(Job.run_id == old.id)))
        if not any(
            j.status in config.RETRYABLE and (j.kind == "profile" or j.requests > 0) for j in jobs
        ):
            raise ValueError("没有可直接重试项；拓扑结构异常请重新完整评估")
        run = Run(
            system_id=old.system_id,
            system_name=old.system_name,
            mode=old.mode,
            environment=old.environment,
            active_key=key,
            options=old.options,
            profile=old.profile,
            parent_id=old.id,
            status="running",
        )
        batch = Batch(mode=old.mode)
        session.add_all([run, batch])
        session.flush()
        session.add(Link(batch_id=batch.id, run_id=run.id))
        if old.profile is None:
            session.add(Job(run_id=run.id, kind="profile"))
        else:
            for job in jobs:
                if job.kind != "capacity":
                    continue
                repeat = job.status in config.RETRYABLE and job.requests > 0
                session.add(
                    Job(
                        run_id=run.id,
                        kind=job.kind,
                        module=job.module,
                        cluster=job.cluster,
                        nodes=job.nodes,
                        status="queued" if repeat else job.status,
                        note="" if repeat else job.note,
                        result=None if repeat else job.result,
                        evaluated_at=None if repeat else job.evaluated_at,
                        origin_job_id=job.id if repeat else (job.origin_job_id or job.id),
                    )
                )
        return {"id": batch.id, "reused": [], "run_ids": [run.id]}


def _status_counts(jobs):
    counts = {
        "queued": 0,
        "running": 0,
        "collecting": 0,
        "retry_wait": 0,
        "success": 0,
        "incomplete": 0,
        "failed": 0,
        "exhausted": 0,
        "skipped": 0,
    }
    for job in jobs:
        counts[job.status] = counts.get(job.status, 0) + 1
    return counts


def _progress(jobs):
    eligible = [job for job in jobs if job.kind == "capacity" and job.status != "skipped"]
    finished = [job for job in eligible if job.status not in config.ACTIVE]
    return {
        "completed": len(finished),
        "total": len(eligible),
        "percent": round(len(finished) * 100 / len(eligible)) if eligible else 0,
        "known": bool(eligible),
    }


def _stage(run, jobs):
    profile = next((job for job in jobs if job.kind == "profile"), None)
    if not profile and run.parent_id is None:
        return {"key": "queued", "label": "等待获取系统画像", "index": 0}
    if profile and profile.status == "queued":
        return {"key": "queued", "label": "等待获取系统画像", "index": 0}
    if profile and profile.status == "running":
        return {"key": "profile", "label": "正在获取系统画像", "index": 1}
    if profile and profile.status == "failed":
        return {"key": "profile_failed", "label": "系统画像失败", "index": 1}
    capacity = [job for job in jobs if job.kind == "capacity" and job.status != "skipped"]
    if any(job.status in config.ACTIVE for job in capacity):
        return {"key": "capacity", "label": "正在评估集群", "index": 3}
    return {"key": "done", "label": "评估已结束", "index": 4}


def _task_summary(run, jobs, updated=None):
    capacity = [job for job in jobs if job.kind == "capacity"]
    counts = _status_counts(capacity)
    return {
        "id": run.id,
        "system_id": run.system_id,
        "system_name": run.system_name,
        "mode": run.mode,
        "source": run.options.get("_upstream_source", "legacy"),
        "status": run.status,
        "note": run.note,
        "created": run.created,
        "updated": updated
        or max([run.created] + [job.evaluated_at for job in jobs if job.evaluated_at]),
        "parent_id": run.parent_id,
        "active": bool(run.active_key),
        "stage": _stage(run, jobs),
        "progress": _progress(jobs),
        "counts": counts,
    }


def tasks(page=1, size=20, q="", status=""):
    with db.Session() as session:
        conditions = [Run.environment == config.ENVIRONMENT]
        if q:
            needle = q.strip().lower()
            conditions.append(
                or_(
                    func.lower(Run.system_id).contains(needle, autoescape=True),
                    func.lower(Run.system_name).contains(needle, autoescape=True),
                )
            )
        if status == "active":
            conditions.append(Run.active_key.is_not(None))
        elif status == "attention":
            conditions.append(Run.status.in_(("partial", "profile_failed")))
        elif status:
            conditions.append(Run.status == status)
        total = session.scalar(select(func.count()).select_from(Run).where(*conditions)) or 0
        runs = list(
            session.scalars(
                select(Run)
                .options(
                    load_only(
                        Run.id,
                        Run.system_id,
                        Run.system_name,
                        Run.mode,
                        Run.environment,
                        Run.active_key,
                        Run.created,
                        Run.parent_id,
                        Run.status,
                        Run.note,
                    )
                )
                .where(*conditions)
                .order_by(Run.created.desc())
                .offset((page - 1) * size)
                .limit(size)
            )
        )
        jobs_by_run = {}
        if runs:
            run_ids = [run.id for run in runs]
            for job in session.scalars(
                select(Job)
                .options(
                    load_only(
                        Job.run_id,
                        Job.kind,
                        Job.status,
                        Job.evaluated_at,
                    )
                )
                .where(Job.run_id.in_(run_ids))
            ):
                jobs_by_run.setdefault(job.run_id, []).append(job)
            updated = dict(
                session.execute(
                    select(Job.run_id, func.max(Log.finished))
                    .join(Log, Log.job_id == Job.id)
                    .where(Job.run_id.in_(run_ids))
                    .group_by(Job.run_id)
                ).all()
            )
        else:
            updated = {}
        items = [
            _task_summary(run, jobs_by_run.get(run.id, []), updated.get(run.id)) for run in runs
        ]
        return {"items": items, "total": total}


def _component_status(jobs):
    eligible = [job for job in jobs if job.status != "skipped"]
    if not eligible:
        return "skipped"
    if any(job.status in config.ACTIVE for job in eligible):
        return "running"
    failures = [job for job in eligible if job.status in config.RETRYABLE]
    successes = [job for job in eligible if job.status == "success"]
    if failures:
        return "partial" if successes else "failed"
    return "completed" if successes else "empty"


def run_data(run_id):
    with db.Session() as session:
        run = session.get(Run, run_id)
        if not run:
            raise LookupError("系统评估不存在")
        jobs = list(
            session.scalars(
                select(Job).where(Job.run_id == run.id).order_by(Job.module, Job.cluster)
            )
        )
        grouped = {}
        for job in jobs:
            if job.kind == "capacity":
                grouped.setdefault(job.module, []).append(job)
        components = []
        for module, module_jobs in grouped.items():
            clusters = []
            for job in module_jobs:
                rows = job_rows(job, run)
                clusters.append(
                    {
                        "job_id": job.id,
                        "cluster": job.cluster,
                        "status": job.status,
                        "note": job.note,
                        "requests": job.requests,
                        "collection_round": job.collection_round,
                        "next_at": job.next_at
                        if job.status in ("collecting", "retry_wait")
                        else None,
                        "evaluated_at": job.evaluated_at,
                        "idcs": [row["idc"] for row in rows],
                        "machine_count": sum(row["count"] for row in rows),
                        "recommendation": rows[0]["recommendation"] if rows else {},
                        "assessment_count": rows[0]["assessment_count"] if rows else 0,
                        "assessments": rows[0]["assessments"] if rows else [],
                        "rows": rows,
                    }
                )
            components.append(
                {
                    "module": module,
                    "status": _component_status(module_jobs),
                    "progress": _progress(module_jobs),
                    "counts": _status_counts(module_jobs),
                    "clusters": clusters,
                    "skipped": all(job.status == "skipped" for job in module_jobs),
                }
            )
        profile = next((job for job in jobs if job.kind == "profile"), None)
        latest = session.scalar(
            select(func.max(Log.finished))
            .join(Job, Job.id == Log.job_id)
            .where(Job.run_id == run.id)
        )
        return {
            **_task_summary(run, jobs, latest),
            "options": run.options,
            "profile_job_id": profile.id if profile else None,
            "components": components,
        }


def settle(session, run):
    session.flush()
    jobs = list(session.scalars(select(Job).where(Job.run_id == run.id)))
    if any(j.status in config.ACTIVE for j in jobs):
        run.status = "running"
        return
    if any(j.kind == "profile" and j.status == "failed" for j in jobs):
        run.status = "profile_failed"
        run.note = next(j.note for j in jobs if j.kind == "profile" and j.status == "failed")
    elif any(j.status in config.RETRYABLE for j in jobs):
        run.status = "partial"
    elif not any(j.kind == "capacity" and j.status == "success" for j in jobs):
        run.status = "empty"
    else:
        run.status = "completed"
    run.active_key = None


def job_rows(job, run):
    groups, _ = summarize_nodes(job.nodes)
    result = job.result or {}
    views = assessment_views(result, job.nodes, run.options["stale_days"])
    assessments = assessment_summaries(views)
    warnings = [
        (f"结果 {view['index']}：" if len(views) > 1 else "") + warning
        for view in views
        for warning in view["warnings"]
    ]
    last_dates = views[0]["last_dates"] if len(views) == 1 else {}
    if not groups:
        groups = {"—": {"count": 0, "warnings": [], "specs": {}}}
    return [
        {
            "job_id": job.id,
            "run_id": run.id,
            "system_id": run.system_id,
            "system_name": run.system_name,
            "module": job.module,
            "cluster": job.cluster,
            "idc": idc,
            "count": g["count"],
            "specs": g["specs"],
            "recommendation": result.get("spec", {}),
            "assessments": assessments,
            "current_resources": views[0]["current_resources"] if len(views) == 1 else {},
            "assessment_count": len(assessments),
            "status": job.status,
            "note": job.note,
            "warnings": list(dict.fromkeys(g["warnings"] + warnings)),
            "collection_round": job.collection_round,
            "requests": job.requests,
            "next_at": job.next_at if job.status in ("collecting", "retry_wait") else None,
            "evaluated_at": job.evaluated_at,
            "mode": run.mode,
            "source": run.options.get("_upstream_source", "legacy"),
            "last_dates": last_dates,
            "origin_job_id": job.origin_job_id,
        }
        for idc, g in groups.items()
    ]


def batch_data(batch_id, q="", status="", module="", idc="", system_id=""):
    with db.Session() as session:
        batch = session.get(Batch, batch_id)
        if not batch:
            raise LookupError("任务不存在")
        runs = list(
            session.scalars(
                select(Run)
                .join(Link, Link.run_id == Run.id)
                .where(Link.batch_id == batch_id)
                .order_by(Run.created, Run.system_id)
            )
        )
        jobs = (
            list(
                session.scalars(
                    select(Job)
                    .where(Job.run_id.in_([r.id for r in runs]))
                    .order_by(Job.module, Job.cluster)
                )
            )
            if runs
            else []
        )
        by_id = {r.id: r for r in runs}
        all_rows = [
            row for j in jobs if j.kind == "capacity" for row in job_rows(j, by_id[j.run_id])
        ]
        counts = {"success": 0, "waiting": 0, "failed": 0, "skipped": 0, "active": 0}
        for job in jobs:
            if job.kind != "capacity":
                continue
            key = (
                "waiting"
                if job.status == "collecting"
                else "failed"
                if job.status in config.RETRYABLE
                else "active"
                if job.status in config.ACTIVE
                else job.status
            )
            counts[key] = counts.get(key, 0) + 1
        rows = [
            r
            for r in all_rows
            if (not q or q.lower() in f"{r['cluster']} {r['system_id']} {r['system_name']}".lower())
            and (
                not status
                or r["status"] == status
                or (status == "attention" and r["status"] in config.RETRYABLE)
            )
            and (not module or r["module"] == module)
            and (not idc or r["idc"] == idc)
            and (not system_id or r["system_id"] == system_id)
        ]
        profiles = {j.run_id: j for j in jobs if j.kind == "profile"}
        return {
            "id": batch.id,
            "created": batch.created,
            "mode": batch.mode,
            "active": any(r.active_key for r in runs),
            "outcome": summary(runs, [(j.kind, j.status) for j in jobs])["outcome"],
            "counts": counts,
            "runs": [
                {
                    "id": r.id,
                    "system_id": r.system_id,
                    "system_name": r.system_name,
                    "source": r.options.get("_upstream_source", "legacy"),
                    "status": r.status,
                    "note": r.note,
                    "parent_id": r.parent_id,
                    "created": r.created,
                    "options": r.options,
                    "profile_job_id": profiles[r.id].id if r.id in profiles else None,
                }
                for r in runs
            ],
            "filters": {
                "modules": sorted({r["module"] for r in all_rows}),
                "idcs": sorted({r["idc"] for r in all_rows}),
            },
            "rows": rows,
            "total": len(rows),
            "job_ids": list(dict.fromkeys(r["job_id"] for r in rows)),
        }


def detail(job_id):
    with db.Session() as session:
        job = session.get(Job, job_id)
        if not job:
            raise LookupError("请求记录不存在")
        run = session.get(Run, job.run_id)
        raw = (job.result or {}).get("raw", {})
        assessments = assessment_views(job.result, job.nodes, run.options["stale_days"])
        single = assessments[0] if len(assessments) == 1 else {}
        fallback_excerpt = None
        if raw:
            excerpt, size, truncated = response_evidence(raw)
            fallback_excerpt = {
                "excerpt": excerpt,
                "bytes": size,
                "truncated": truncated,
            }
        return {
            "rows": job_rows(job, run),
            "kind": job.kind,
            "assessments": assessments,
            "charts": single.get("charts", []),
            "reference": single.get("reference"),
            "peers": single.get("peers", []),
            "options": run.options,
            "parent_id": run.parent_id,
            "request_payload": request_payload(
                {
                    "kind": job.kind,
                    "system_id": run.system_id,
                    "module": job.module,
                    "cluster": job.cluster,
                }
            ),
            "fallback_response": fallback_excerpt,
        }


def logs(job_id, offset=0, limit=50):
    with db.Session() as session:
        if session.get(Job, job_id) is None:
            raise LookupError("请求记录不存在")
        records = session.scalars(
            select(Log)
            .where(Log.job_id == job_id)
            .order_by(Log.id.desc())
            .offset(offset)
            .limit(limit)
        )
        return [
            {
                "id": record.id,
                "started": record.started,
                "finished": record.finished,
                "http_status": record.http_status,
                "outcome": record.outcome,
                "message": record.message,
                "attempt": record.attempt,
                "collection_round": record.collection_round,
                "request_payload": record.request_payload,
                "response_excerpt": record.response_excerpt,
                "response_bytes": record.response_bytes,
                "response_truncated": record.response_truncated,
                "error_stage": record.error_stage,
                "error_type": record.error_type,
            }
            for record in records
        ]
