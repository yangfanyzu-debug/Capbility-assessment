import os
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field, model_validator

ROOT = Path(__file__).resolve().parents[2]
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{ROOT / 'demo.db'}")
PROFILE_URL = os.getenv("PROFILE_URL", "")
CAPACITY_URL = os.getenv("CAPACITY_URL", "")
ENVIRONMENT = os.getenv("APP_ENVIRONMENT", "local")
REAL_ENABLED = os.getenv("ENABLE_REAL_MODE", "false").lower() == "true"
UPSTREAM_SOURCE = os.getenv("UPSTREAM_SOURCE", "production")
MAX_RESPONSE_BYTES = 10 * 1024 * 1024
LOG_RESPONSE_EXCERPT_BYTES = 64 * 1024
ACTIVE = ("queued", "running", "collecting", "retry_wait")
RETRYABLE = ("failed", "exhausted", "incomplete")


class Options(BaseModel):
    profile_concurrency: int = Field(2, ge=1, le=10)
    capacity_concurrency: int = Field(2, ge=1, le=10)
    profile_timeout: int = Field(120, ge=1, le=600)
    capacity_timeout: int = Field(120, ge=1, le=600)
    collection_interval: int = Field(600, ge=1, le=86400)
    collection_retries: int = Field(5, ge=0, le=20)
    transport_retries: int = Field(2, ge=0, le=5)
    transport_delay: int = Field(30, ge=1, le=3600)
    stale_days: int = Field(7, ge=1, le=365)


def upstream_ready():
    return bool(
        REAL_ENABLED
        and PROFILE_URL
        and CAPACITY_URL
        and (DATABASE_URL.startswith("mysql") or ENVIRONMENT == "local")
    )


class CreateBatch(BaseModel):
    system_ids: list[str] = Field(min_length=1, max_length=100)
    mode: Literal["real"] = "real"
    options: Options = Field(default_factory=Options)

    @model_validator(mode="after")
    def real_limits(self):
        if self.options.collection_interval < 60:
            raise ValueError("采集间隔不得低于 60 秒")
        return self
