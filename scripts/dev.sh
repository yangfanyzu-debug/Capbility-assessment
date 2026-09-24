#!/usr/bin/env bash
set -euo pipefail
TASK_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$TASK_ROOT"
export PYTHONPATH="$TASK_ROOT/backend"
export APP_ENVIRONMENT=local
export ENABLE_REAL_MODE=true
export UPSTREAM_SOURCE=sample
export PROFILE_URL=http://127.0.0.1:9212/osenv/metadata/profile
export CAPACITY_URL=http://127.0.0.1:9960/osenv/cap/daily
if [[ -z "${DATABASE_URL:-}" ]]; then
  echo '请先设置 MySQL DATABASE_URL；本地开发也必须使用 MySQL。' >&2
  exit 1
fi
if [[ ! -x .venv/bin/python || ! -d frontend/node_modules ]]; then
  echo '请先按 README 安装依赖并初始化数据库。' >&2
  exit 1
fi
.venv/bin/python - <<'PY'
import socket
for port in (8100, 5174, 9212, 9960):
    with socket.socket() as connection:
        connection.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            connection.bind(('127.0.0.1', port))
        except OSError:
            raise SystemExit(f'端口 {port} 已占用；请使用已有服务或手动选择端口，不会停止其他进程。')
from app.db import Session, Gate
with Session() as session:
    if session.get(Gate, 1) is None:
        raise SystemExit('数据库未初始化，请先运行 python -m app.init_db。')
PY
TASK_PIDS=()
cleanup() {
  trap - EXIT INT TERM
  for task_pid in "${TASK_PIDS[@]}"; do
    kill -TERM "$task_pid" 2>/dev/null || true
  done
  for task_pid in "${TASK_PIDS[@]}"; do
    wait "$task_pid" 2>/dev/null || true
  done
}
trap cleanup EXIT INT TERM
.venv/bin/python -m uvicorn mock_upstreams.apps:profile_app --host 127.0.0.1 --port 9212 &
TASK_PIDS+=("$!")
.venv/bin/python -m uvicorn mock_upstreams.apps:capacity_app --host 127.0.0.1 --port 9960 &
TASK_PIDS+=("$!")
.venv/bin/python - <<'PY'
import time
from urllib.request import urlopen

for port in (9212, 9960):
    for attempt in range(50):
        try:
            with urlopen(f'http://127.0.0.1:{port}/health', timeout=1) as response:
                if response.status == 200:
                    break
        except OSError:
            time.sleep(0.1)
    else:
        raise SystemExit(f'示例接口 {port} 启动失败')
PY
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8100 &
TASK_PIDS+=("$!")
.venv/bin/python -m app.worker &
TASK_PIDS+=("$!")
(cd frontend && exec node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5174 --strictPort) &
TASK_PIDS+=("$!")
echo '页面：http://127.0.0.1:5174/#assessment；按 Ctrl+C 停止本脚本启动的五个进程。'
wait
