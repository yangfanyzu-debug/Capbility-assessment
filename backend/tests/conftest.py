import pytest
from sqlalchemy.orm import sessionmaker

from app import db


@pytest.fixture
def database(tmp_path, monkeypatch):
    engine = db.make_engine(f"sqlite:///{tmp_path / 'test.db'}")
    db.initialize(engine)
    monkeypatch.setattr(db, "Session", sessionmaker(engine, expire_on_commit=False))
    yield engine
    engine.dispose()
