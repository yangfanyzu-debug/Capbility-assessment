import os
from uuid import uuid4

import pytest
from sqlalchemy import text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

# Import-time engine construction must never fall back to a local database.
os.environ["DATABASE_URL"] = "mysql+pymysql://test:test@127.0.0.1:3306/capacity_assessment_test"

from app import config, db, schema


@pytest.fixture
def database(monkeypatch):
    test_url = os.getenv("TEST_DATABASE_URL")
    if not test_url:
        pytest.skip("需要独立可写的 MySQL TEST_DATABASE_URL，绝不使用正式库运行测试")
    if os.getenv("TEST_MYSQL_ALLOW_WRITES") != "yes":
        pytest.fail("设置 TEST_MYSQL_ALLOW_WRITES=yes 后才允许创建和删除临时测试库")
    parsed = make_url(test_url)
    if parsed.drivername != "mysql+pymysql" or parsed.database != "capacity_assessment_test":
        pytest.fail("TEST_DATABASE_URL 必须指向专用的 capacity_assessment_test MySQL 库")
    test_schema_name = f"capacity_test_{uuid4().hex[:16]}"
    admin = db.make_engine(parsed.set(database=None))
    with admin.begin() as connection:
        connection.execute(text(f"CREATE DATABASE `{test_schema_name}` CHARACTER SET utf8mb4"))
    engine = db.make_engine(parsed.set(database=test_schema_name))
    monkeypatch.setattr(config, "REAL_ENABLED", True)
    monkeypatch.setattr(config, "ENVIRONMENT", "local")
    monkeypatch.setattr(config, "PROFILE_URL", "http://127.0.0.1:9212/osenv/metadata/profile")
    monkeypatch.setattr(config, "CAPACITY_URL", "http://127.0.0.1:9960/osenv/cap/daily")
    monkeypatch.setattr(config, "UPSTREAM_SOURCE", "sample")
    try:
        schema.upgrade(engine)
        monkeypatch.setattr(db, "Session", sessionmaker(engine, expire_on_commit=False))
        yield engine
    finally:
        engine.dispose()
        with admin.begin() as connection:
            connection.execute(text(f"DROP DATABASE `{test_schema_name}`"))
        admin.dispose()
