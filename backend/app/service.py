import hashlib
import json

from sqlalchemy import select

from . import config, db
from .db import Batch, Job, Link, Log, Run
from .parsing import curves, summarize_nodes
from .overview import summary


def systems():
    return json.loads((config.ROOT / "systems.json").read_text())


def active_key(system_id, mode):
    namespace = (
        f"{config.ENVIRONMENT}|{mode}|{config.PROFILE_URL}|{config.CAPACITY_URL}|{system_id}"
    )
    return hashlib.sha256(namespace.encode()).hexdigest()


def create_batch(request):
    catalog = {x["系统ID"]: x for x in systems()}
    ids = list(dict.fromkeys(request.system_ids))
    if any(i not in catalog for i in ids):
        raise ValueError("包含未知系统 ID")
    if request.mode == "real" and not (
        config.REAL_ENABLED
        and config.DATABASE_URL.startswith("mysql")
        and config.PROFILE_URL
        and config.CAPACITY_URL
    ):
        raise ValueError("真实模式需要 MySQL、两个接口地址及 ENABLE_REAL_MODE=true")
    reused = []
    with db.transaction() as session:
        batch = Batch(mode=request.mode)
        session.add(batch)
        session.flush()
        for sid in ids:
            key = active_key(sid, request.mode)
            run = session.scalar(select(Run).where(Run.active_key == key))
            if run:
                reused.append(sid)
            else:
                run = Run(
                    system_id=sid,
                    system_name=catalog[sid]["系统名称"],
                    mode=request.mode,
                    environment=config.ENVIRONMENT,
                    active_key=key,
                    options={**request.options.model_dump(), "_source_key": key},
                )
                session.add(run)
                session.flush()
                session.add(Job(run_id=run.id, kind="profile"))
            session.add(Link(batch_id=batch.id, run_id=run.id))
        return {"id": batch.id, "reused": reused}


def retry_run(run_id):
    with db.transaction() as session:
        old = session.get(Run, run_id)
        if not old:
            raise LookupError("系统评估不存在")
        if old.environment != config.ENVIRONMENT:
            raise ValueError("不能跨环境重试")
        key = active_key(old.system_id, old.mode)
        if old.options.get("_source_key", key) != key:
            raise ValueError("接口配置已变化，请重新完整评估")
        if old.mode == "real" and not config.REAL_ENABLED:
            raise ValueError("真实接口模式未启用")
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
        return {"id": batch.id, "reused": []}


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
    groups, identities = summarize_nodes(job.nodes)
    result = job.result or {}
    raw = result.get("raw", {})
    warnings = []
    if result and isinstance(raw.get("本地集群信息"), list):
        _, other = summarize_nodes(raw["本地集群信息"])
        if identities != other:
            warnings.append("画像与容量接口机器清单不一致")
    elif result:
        warnings.append("容量接口未提供机器清单，无法核对")
    charts = curves(raw, run.options["stale_days"]) if result else []
    if any(c["warnings"] for c in charts):
        warnings.extend(w for c in charts for w in c["warnings"])
    last_dates = {c["key"]: c["last_date"] for c in charts}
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
            "status": job.status,
            "note": job.note,
            "warnings": list(dict.fromkeys(g["warnings"] + warnings)),
            "collection_round": job.collection_round,
            "requests": job.requests,
            "next_at": job.next_at if job.status in ("collecting", "retry_wait") else None,
            "evaluated_at": job.evaluated_at,
            "mode": run.mode,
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
        return {
            "rows": job_rows(job, run),
            "kind": job.kind,
            "charts": curves(raw, run.options["stale_days"]) if job.result else [],
            "reference": raw.get("参照集群") if isinstance(raw.get("参照集群"), str) else None,
            "peers": [value for value in raw.get("同城集群", []) if isinstance(value, str)]
            if isinstance(raw.get("同城集群"), list)
            else [],
            "options": run.options,
            "parent_id": run.parent_id,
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
            }
            for record in records
        ]
