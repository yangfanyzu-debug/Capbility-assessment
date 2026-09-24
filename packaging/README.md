# 内网部署包

本包包含已构建的 Vue 前端、FastAPI 评估后端、两个可独立运行的上游示例接口、系统清单，以及 Linux x86_64 / Python 3.11 的离线依赖 wheel。前端构建路径写在 `manifest.json` 的 `base` 中；本包路径为 `__BASE_PATH__`。目标环境需要 Linux x86_64、Python 3.11、MySQL、Nginx 和 systemd。无需在目标机安装 Node.js。

## 1. 解包和安装 Python 依赖

先校验压缩包旁的 `.sha256` 文件，再将压缩包解到 `/opt`，使项目根目录为 `/opt/capacity-assessment`：

```bash
sha256sum -c capacity-assessment-*.zip.sha256
sudo unzip capacity-assessment-*.zip -d /opt
cd /opt/capacity-assessment
python3.11 -m venv .venv
.venv/bin/pip install --no-index --find-links wheels -r backend/requirements.txt
```

若目标平台或 Python 版本不符，不要使用本包的 wheel；在相应平台重新下载依赖并重新打包。建议给应用目录和环境变量文件设置仅服务账号可读的权限。

## 2. 配置数据库和上游接口

准备独立的 MySQL 数据库与应用账号。根据 `deploy/capacity-assessment.env.example` 创建 `/etc/capacity-assessment.env`，填入实际连接串和上游 URL。示例中的两个 URL 指向同机的 FastAPI 示例接口；接入正式接口时改成实际地址，并将 `UPSTREAM_SOURCE` 改为 `production`。密码中的 URL 特殊字符需要编码。API 和 Worker 使用同一个环境文件；不要把真实环境文件放进应用目录或压缩包。

初始化前备份已有数据库。`app.init_db` 会创建应用表，也会对旧版 `request_logs` 执行补列和字段扩容：

```bash
cd /opt/capacity-assessment
set -a
. /etc/capacity-assessment.env
set +a
PYTHONPATH=backend .venv/bin/python -m app.init_db
```

环境文件示例不含 `export`，systemd 的 `EnvironmentFile` 也要求这一格式。内网环境必须配置 MySQL、两个上游 URL 和 `ENABLE_REAL_MODE=true`；SQLite 仅供本地开发。

## 3. 托管 API 和 Worker

参考 `deploy/cap-api.service.example` 与 `deploy/cap-worker.service.example`，先确认 `capacity` 服务账号存在，且能读取应用目录与环境文件；按实际账号、目录和端口调整后安装为 systemd 单元：

```bash
sudo install -m 0644 deploy/cap-api.service.example /etc/systemd/system/cap-api.service
sudo install -m 0644 deploy/cap-worker.service.example /etc/systemd/system/cap-worker.service
sudo systemctl daemon-reload
sudo systemctl enable --now cap-api cap-worker
```

如使用随包附带的示例接口，另安装并启动两个单元。它们只在本机回环地址监听，返回示例 JSON，不代表正式接口。连接正式接口时无需启动：

```bash
sudo install -m 0644 deploy/cap-profile-sample.service.example /etc/systemd/system/cap-profile-sample.service
sudo install -m 0644 deploy/cap-capacity-sample.service.example /etc/systemd/system/cap-capacity-sample.service
sudo systemctl daemon-reload
sudo systemctl enable --now cap-profile-sample cap-capacity-sample
curl -fsS http://127.0.0.1:9212/health
curl -fsS http://127.0.0.1:9960/health
```

API 与 Worker 必须同时运行；只启动 API 时不会执行评估任务。先检查本机 API：

```bash
curl -fsS http://127.0.0.1:8100/api/health
curl -fsS http://127.0.0.1:8100/api/config
```

`/api/health` 应返回 `status: ok`，`/api/config` 应返回 `storage: mysql` 和 `real_enabled: true`。

## 4. Nginx

参考 `deploy/nginx.conf.example`，将三个 `location` 段加入现有 `server` 块，先运行 `nginx -t` 再重载。前端静态资源在 `frontend/dist`；`__BASE_PATH__api/` 必须反代到后端的 `/api/`。若 Nginx 在容器内，静态目录须挂载进容器，API 地址也须改为容器可达的宿主地址，不能使用容器内的 `127.0.0.1`。

访问 `__BASE_PATH__`，选择一个系统验证任务与集群结果。浏览器页面引用 Google Fonts，完全隔离的内网会回退到系统字体；不影响评估功能，但文字外观可能略有差异。

## 更新和回退

更新前备份当前包、环境文件、Nginx 配置和数据库。先将新包解到独立目录，核对 `manifest.json` 与配置，再切换静态目录和服务目录。回退应用时恢复旧包与配置；数据库初始化可能产生的结构变更需要按备份和变更记录单独处理。

本包包含两份 JSON 示例及其 FastAPI 服务，不包含数据库数据、密码或旧部署脚本。使用示例接口时，页面会提示“仅供流程联调”；正式评估需切换到内网实际接口。
