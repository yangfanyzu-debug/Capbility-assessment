"""Lightweight execution summaries; never load result snapshots for history."""

from sqlalchemy import select
from sqlalchemy.orm import load_only

from . import config, db
from .db import Batch, Job, Link, Run


def summary(runs, jobs):
    counts = {"success": 0, "failed": 0, "waiting": 0, "active": 0, "skipped": 0, "other": 0}
    for kind, status in jobs:
        if kind != "capacity":
            continue
        if status in config.RETRYABLE:
            key = "failed"
        elif status == "collecting":
            key = "waiting"
        elif status in config.ACTIVE:
            key = "active"
        elif status == "success":
            key = "success"
        elif status == "skipped":
            key = "skipped"
        else:
            key = "other"
        counts[key] += 1
    profile_failures = sum(r.status == "profile_failed" for r in runs)
    if any(r.active_key for r in runs):
        outcome = "running"
    elif counts["failed"] or profile_failures:
        outcome = "partial" if counts["success"] else "failed"
    elif counts["success"]:
        outcome = "completed"
    else:
        outcome = "empty"
    return {
        "outcome": outcome,
        "counts": counts,
        "profile_failures": profile_failures,
        "supplementary": any(r.parent_id for r in runs),
    }


def history(page, size, q="", outcome=""):
    with db.Session() as session:
        batches = list(session.scalars(select(Batch).order_by(Batch.created.desc())))
        runs = {
            r.id: r
            for r in session.scalars(
                select(Run).options(
                    load_only(
                        Run.id,
                        Run.system_id,
                        Run.system_name,
                        Run.status,
                        Run.active_key,
                        Run.parent_id,
                    )
                )
            )
        }
        links = {}
        for bid, rid in session.execute(select(Link.batch_id, Link.run_id)):
            links.setdefault(bid, []).append(rid)
        jobs = {}
        for rid, kind, state in session.execute(select(Job.run_id, Job.kind, Job.status)):
            jobs.setdefault(rid, []).append((kind, state))
        items = []
        for batch in batches:
            linked = [runs[rid] for rid in links.get(batch.id, [])]
            data = summary(linked, [j for r in linked for j in jobs.get(r.id, [])])
            text = " ".join(f"{r.system_id} {r.system_name}" for r in linked)
            if q.lower() not in text.lower() or (outcome and data["outcome"] != outcome):
                continue
            items.append(
                {
                    "id": batch.id,
                    "created": batch.created,
                    "mode": batch.mode,
                    "systems": [r.system_id for r in linked],
                    "system_names": [r.system_name for r in linked],
                    "active": data["outcome"] == "running",
                    **data,
                }
            )
        return {"items": items[(page - 1) * size : page * size], "total": len(items)}


def activity(mode, key_for_system):
    with db.Session() as session:
        runs = session.scalars(
            select(Run)
            .where(Run.mode == mode, Run.environment == config.ENVIRONMENT)
            .options(
                load_only(
                    Run.id, Run.system_id, Run.status, Run.created, Run.active_key, Run.options
                )
            )
            .order_by(Run.created.desc())
        )
        result = {}
        for run in runs:
            key = key_for_system(run.system_id, mode)
            if run.options.get("_source_key", key) != key:
                continue
            item = result.setdefault(
                run.system_id,
                {"created": run.created, "status": run.status, "active": False, "run_id": run.id},
            )
            if run.active_key == key:
                item.update(active=True, run_id=run.id, status=run.status)
        return result
