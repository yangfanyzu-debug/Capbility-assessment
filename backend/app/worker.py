import asyncio
import logging
import signal

from sqlalchemy import select

from . import config, db, schema
from .db import Job, Log, Run
from .parsing import InvalidResponse, parse_capacity, parse_profile
from .service import active_key, settle
from .upstream import UpstreamError, fetch, request_payload, response_evidence

logger = logging.getLogger("capacity.worker")


def recover(session, timestamp):
    expired = list(
        session.scalars(select(Job).where(Job.status == "running", Job.lease_until < timestamp))
    )
    for job in expired:
        run = session.get(Run, job.run_id)
        if run.mode != "real" or not config.upstream_ready():
            continue
        if run.environment != config.ENVIRONMENT or run.options.get(
            "_source_key", active_key(run.system_id, run.mode)
        ) != active_key(run.system_id, run.mode):
            continue
        log = session.scalar(select(Log).where(Log.token == job.token, Log.job_id == job.id))
        if log:
            log.finished, log.outcome, log.message = (
                timestamp,
                "interrupted",
                "执行租约过期，结果未知",
            )
        run = session.get(Run, job.run_id)
        # Recovery is bounded as a technical failure, rather than resetting budgets forever.
        if job.kind == "capacity" and job.transport_retry < run.options["transport_retries"]:
            job.transport_retry += 1
            job.status, job.next_at = (
                "retry_wait",
                timestamp + run.options["transport_delay"] * job.transport_retry,
            )
            job.note = "执行中断，等待恢复重试"
        else:
            job.status, job.note = "failed", "执行中断；恢复额度耗尽，请手动重试"
        job.token, job.lease_until = None, 0
        settle(session, run)


def claim(timestamp=None):
    timestamp = db.now() if timestamp is None else timestamp
    with db.transaction() as session:
        recover(session, timestamp)
        running = [
            job
            for job in session.scalars(select(Job).where(Job.status == "running"))
            if (
                (run := session.get(Run, job.run_id)).mode == "real"
                and run.environment == config.ENVIRONMENT
                and run.options.get("_source_key", active_key(run.system_id, run.mode))
                == active_key(run.system_id, run.mode)
            )
        ]
        candidates = session.scalars(
            select(Job)
            .join(Run, Run.id == Job.run_id)
            .where(
                Job.status.in_(("queued", "collecting", "retry_wait")),
                Job.next_at <= timestamp,
                Run.environment == config.ENVIRONMENT,
            )
            .order_by(Job.next_at, Job.id)
        )
        for job in candidates:
            run = session.get(Run, job.run_id)
            if run.options.get("_source_key", active_key(run.system_id, run.mode)) != active_key(
                run.system_id, run.mode
            ):
                continue
            if run.mode != "real" or not config.upstream_ready():
                continue
            same_kind = [j for j in running if j.kind == job.kind]
            limits = [run.options[job.kind + "_concurrency"]]
            limits += [
                session.get(Run, j.run_id).options[job.kind + "_concurrency"] for j in same_kind
            ]
            if len(same_kind) >= min(limits):
                continue
            token = db.uid()
            job.status, job.token = "running", token
            job.lease_until = timestamp + run.options[job.kind + "_timeout"] + 30
            job.requests += 1
            run.status = "running"
            session.add(
                Log(
                    job_id=job.id,
                    token=token,
                    started=timestamp,
                    outcome="running",
                    attempt=job.requests,
                    collection_round=job.collection_round,
                    request_payload=request_payload(
                        {
                            "kind": job.kind,
                            "system_id": run.system_id,
                            "module": job.module,
                            "cluster": job.cluster,
                        }
                    ),
                )
            )
            return {
                "id": job.id,
                "token": token,
                "kind": job.kind,
                "system_id": run.system_id,
                "system_name": run.system_name,
                "mode": run.mode,
                "module": job.module,
                "cluster": job.cluster,
                "nodes": job.nodes,
                "options": run.options,
                "collection_round": job.collection_round,
            }
    return None


def finish(work, body=None, status=None, error=None, timestamp=None):
    timestamp = db.now() if timestamp is None else timestamp
    with db.transaction() as session:
        job = session.get(Job, work["id"])
        if not job or job.status != "running" or job.token != work["token"]:
            return False
        run = session.get(Run, job.run_id)
        log = session.scalar(select(Log).where(Log.job_id == job.id, Log.token == job.token))
        log.finished, log.http_status = timestamp, status
        if body is not None:
            log.response_excerpt, log.response_bytes, log.response_truncated = response_evidence(
                body
            )
        job.token, job.lease_until = None, 0
        if error:
            log.http_status = error.status
            if (
                job.kind == "capacity"
                and error.retryable
                and job.transport_retry < run.options["transport_retries"]
            ):
                job.transport_retry += 1
                delay = max(run.options["transport_delay"] * job.transport_retry, error.retry_after)
                job.status, job.next_at = "retry_wait", timestamp + delay
            else:
                job.status = "failed"
            job.note = str(error)[:1000]
            log.response_excerpt = error.response_excerpt
            log.response_bytes = error.response_bytes
            log.response_truncated = error.response_truncated
            log.error_stage = error.error_stage
            log.error_type = error.error_type
        else:
            try:
                if job.kind == "profile":
                    children = parse_profile(body)
                    run.profile = body
                    for child in children:
                        session.add(Job(run_id=run.id, kind="capacity", **child))
                    job.status, job.note = "success", f"发现 {len(children)} 个集群条目"
                else:
                    state, message, result = parse_capacity(body, work["module"])
                    job.note = message[:1000]
                    if state == "collecting":
                        if job.collection_round >= run.options["collection_retries"]:
                            job.status, job.note = "exhausted", "采集重试已达上限：" + job.note
                        else:
                            job.collection_round += 1
                            job.status = "collecting"
                            job.next_at = timestamp + run.options["collection_interval"]
                            job.transport_retry = 0
                    else:
                        job.status, job.result, job.evaluated_at = state, result, timestamp
            except InvalidResponse as exc:
                job.status, job.note = "failed", str(exc)
                log.error_stage, log.error_type = "validation", type(exc).__name__
        log.outcome, log.message = job.status, job.note
        settle(session, run)
        return True


async def execute(work):
    try:
        status, body = await fetch(work)
        finish(work, body=body, status=status)
    except UpstreamError as exc:
        finish(work, error=exc)
    except Exception as exc:
        logger.exception("任务执行异常 job=%s", work["id"])
        finish(
            work,
            error=UpstreamError(
                "Worker 内部异常，请查看服务日志",
                error_stage="worker",
                error_type=type(exc).__name__,
            ),
        )


async def main():
    schema.require_current()
    stop = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, stop.set)
        except NotImplementedError:
            # Windows 的 ProactorEventLoop 不支持 add_signal_handler，退回 signal.signal
            signal.signal(sig, lambda *_: loop.call_soon_threadsafe(stop.set))
    tasks = set()
    while not stop.is_set():
        work = claim()
        if work:
            task = asyncio.create_task(execute(work))
            tasks.add(task)
            task.add_done_callback(tasks.discard)
        else:
            try:
                await asyncio.wait_for(stop.wait(), timeout=0.5)
            except TimeoutError:
                pass
    if tasks:
        await asyncio.gather(*tasks)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    asyncio.run(main())
