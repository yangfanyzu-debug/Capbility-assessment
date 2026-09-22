from types import SimpleNamespace
from app import overview, service, worker
from app.config import CreateBatch


def test_summary_outcomes():
    done = SimpleNamespace(status="completed", active_key=None, parent_id=None)
    failed = SimpleNamespace(status="profile_failed", active_key=None, parent_id="parent")
    assert overview.summary([done], [("capacity", "success")])["outcome"] == "completed"
    assert overview.summary([failed], [])["outcome"] == "failed"
    result = overview.summary([done, failed], [("capacity", "success"), ("capacity", "incomplete")])
    assert result["outcome"] == "partial" and result["supplementary"]
    assert result["profile_failures"] == 1 and result["counts"]["failed"] == 1
    assert overview.summary([done], [("capacity", "skipped")])["outcome"] == "empty"


def test_activity_and_history(database):
    batch = service.create_batch(CreateBatch(system_ids=["OQSS"]))["id"]
    assert overview.activity("mock", service.active_key)["OQSS"]["active"]
    assert overview.activity("real", service.active_key) == {}
    worker.finish(worker.claim(), body={"code": "0000", "data": {}}, status=200)
    assert not overview.activity("mock", service.active_key)["OQSS"]["active"]
    found = overview.history(1, 15, q="oqss", outcome="failed")
    assert found["total"] == 1 and found["items"][0]["id"] == batch
    assert found["items"][0]["profile_failures"] == 1
    assert overview.history(1, 15, outcome="completed")["total"] == 0
    assert overview.history(2, 1)["items"] == []


def test_attention_filters_and_navigation(database):
    batch = service.create_batch(CreateBatch(system_ids=["OQSS"]))["id"]
    worker.finish(
        worker.claim(),
        body={
            "code": "0000",
            "data": {
                "组件拓扑": {"ES": {"cluster": [{"ip": "1", "idc": "A"}, {"ip": "2", "idc": "B"}]}}
            },
        },
        status=200,
    )
    worker.finish(
        worker.claim(),
        body={"code": "0000", "data": {"推荐规格": {"CPU": "2c"}}},
        status=200,
    )
    result = service.batch_data(batch, status="attention")
    assert result["total"] == 2 and len(result["job_ids"]) == 1
    assert all(r["status"] == "incomplete" for r in result["rows"])
    assert service.batch_data(batch, status="success")["job_ids"] == []


def test_system_task_hierarchy(database):
    created = service.create_batch(CreateBatch(system_ids=["OQSS"]))
    run_id = created["run_ids"][0]
    before = service.run_data(run_id)
    assert before["stage"]["key"] == "queued" and not before["progress"]["known"]
    worker.finish(
        worker.claim(),
        body={
            "code": "0000",
            "data": {
                "组件拓扑": {
                    "ES": {
                        "a": [{"ip": "1", "idc": "A"}],
                        "b": [{"ip": "2", "idc": "B"}],
                    },
                    "微服务": {"svc": [{"ip": "3"}]},
                }
            },
        },
        status=200,
    )
    detail = service.run_data(run_id)
    es = next(item for item in detail["components"] if item["module"] == "ES")
    skipped = next(item for item in detail["components"] if item["module"] == "微服务")
    assert detail["progress"] == {"completed": 0, "total": 2, "percent": 0, "known": True}
    assert len(es["clusters"]) == 2 and skipped["skipped"]
    listing = service.tasks(q="oqss")
    assert listing["total"] == 1 and listing["items"][0]["id"] == run_id


def test_system_tasks_filter_and_page_before_loading_jobs(database):
    from sqlalchemy import event

    service.create_batch(CreateBatch(system_ids=["OQSS", "AQYY"]))
    statements = []

    def capture(_connection, _cursor, statement, _parameters, _context, _executemany):
        statements.append(statement)

    event.listen(database, "before_cursor_execute", capture)
    try:
        result = service.tasks(page=2, size=1, status="active")
    finally:
        event.remove(database, "before_cursor_execute", capture)
    assert result["total"] == 2 and len(result["items"]) == 1
    job_queries = [statement for statement in statements if "FROM jobs" in statement]
    assert job_queries
    assert all(
        "jobs.result" not in statement and "jobs.nodes" not in statement
        for statement in job_queries
    )
    assert service.tasks(q="基础安全")["items"][0]["system_id"] == "AQYY"
