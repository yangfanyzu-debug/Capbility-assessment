"""Two standalone FastAPI apps exposing the upstream request contracts."""

import copy
import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel


ROOT = Path(__file__).resolve().parents[1]
SAMPLES = Path(__file__).resolve().parent / "samples"
PROFILE_SAMPLE = SAMPLES / "osenv-metadata-profile-response.sample.json"
CAPACITY_SAMPLE = SAMPLES / "osenv-cap-daily-response.sample.json"
SYSTEMS = ROOT / "systems.json"

profile_app = FastAPI(title="系统画像示例接口")
capacity_app = FastAPI(title="集群资源容量评估示例接口")


class ProfileRequest(BaseModel):
    systemId: str


class CapacityRequest(ProfileRequest):
    module: str
    clusterName: str


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def system_name(system_id: str) -> str:
    for system in read_json(SYSTEMS):
        if system["系统ID"] == system_id:
            return system["系统名称"]
    raise HTTPException(status_code=404, detail=f"未知系统 ID: {system_id}")


@profile_app.get("/health")
@capacity_app.get("/health")
def health():
    return {"status": "ok", "source": "example"}


@profile_app.post("/osenv/metadata/profile")
def profile(request: ProfileRequest):
    name = system_name(request.systemId)
    body = read_json(PROFILE_SAMPLE)
    body["基础信息"]["系统名"] = name
    return body


@capacity_app.post("/osenv/cap/daily")
def capacity(request: CapacityRequest):
    system_name(request.systemId)
    topology = read_json(PROFILE_SAMPLE)["组件拓扑"]
    clusters = topology.get(request.module)
    nodes = clusters.get(request.clusterName) if isinstance(clusters, dict) else None
    if not isinstance(nodes, list):
        raise HTTPException(
            status_code=404,
            detail=f"未找到组件或集群: {request.module}/{request.clusterName}",
        )
    sample = read_json(CAPACITY_SAMPLE)
    results = copy.deepcopy(next(iter(sample["data"].values())))
    for result in results:
        result["本地集群信息"] = nodes
    return {"code": sample["code"], "data": {request.module: results}}
