import pytest
from sqlalchemy.orm import sessionmaker

from app import config, db


@pytest.fixture
def database(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "REAL_ENABLED", True)
    monkeypatch.setattr(config, "ENVIRONMENT", "local")
    monkeypatch.setattr(config, "PROFILE_URL", "http://127.0.0.1:9212/osenv/metadata/profile")
    monkeypatch.setattr(config, "CAPACITY_URL", "http://127.0.0.1:9960/osenv/cap/daily")
    monkeypatch.setattr(config, "UPSTREAM_SOURCE", "sample")
    engine = db.make_engine(f"sqlite:///{tmp_path / 'test.db'}")
    db.initialize(engine)
    monkeypatch.setattr(db, "Session", sessionmaker(engine, expire_on_commit=False))
    yield engine
    engine.dispose()
