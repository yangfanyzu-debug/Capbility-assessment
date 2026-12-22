# 容量治理工作台 / Capacity Desk

工作台统一使用 Vue 3 + TypeScript，包含“系统总览”“存量治理”和“增量管控”菜单。“容量评估”使用 Python 3.11 + FastAPI API、独立 Worker、SQLAlchemy + MySQL 持久化；其他菜单保留原治理页面的示例数据和演示交互，不读取容量评估后端。本地开发也需要 MySQL；两个独立的 FastAPI 示例接口提供上游 HTTP 响应。

前端只有 Vite 标准挂载页 `frontend/index.html`；工作台菜单分别实现为 `frontend/src/governance/` 下的 Vue 组件，容量评估为 `AssessmentView.vue`，不再使用独立静态 HTML 页面或 iframe。演示菜单中的治理流程、资源申请仿真、规则目录和本地工作记录均不会创建真实工单或执行生产变更。

需求基线见 [需求与设计方案.md](docs/需求与设计方案.md)。当前包含：系统任务中心、系统/组件/集群三级进度、系统多选、任务复用、有限重试、历史快照、规格表、三条历史曲线、请求响应证据、异常日志及 CSV 导出。

## 本地运行

需要 Python 3.11、Node.js 22.12+ 或 24，以及独立可写的 MySQL 开发库。第一次安装：

```bash
python3.11 -m venv .venv
.venv/bin/pip install -r backend/requirements.lock
npm --prefix frontend ci
```

先准备独立、可写的开发 MySQL 库；项目按新库初始化，不迁移旧评估历史。项目的 6 张业务表统一使用 `cap_` 前缀。评估 API、Worker、两个示例接口和前端需分别启动，默认端口依次为 8100、9212、9960 和 5174。

在仓库根目录设置以下环境变量，并打开五个终端：

```bash
export APP_ENVIRONMENT=local
export DATABASE_URL='mysql+pymysql://DEV_USER:URL_ENCODED_PASSWORD@DB_HOST:3306/capacity_assessment_dev?charset=utf8mb4'
export ENABLE_REAL_MODE=true
export UPSTREAM_SOURCE=sample
export PROFILE_URL='http://127.0.0.1:9212/osenv/metadata/profile'
export CAPACITY_URL='http://127.0.0.1:9960/osenv/cap/daily'
```

首次启动及以后每次发布，先执行一次数据库发布步骤；没有新迁移时不会重复建表：

```bash
PYTHONPATH=backend .venv/bin/python -m app.release
```

评估 API：

```bash
PYTHONPATH=backend .venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8100
```

画像示例接口：

```bash
.venv/bin/python -m uvicorn mock_upstreams.apps:profile_app --host 127.0.0.1 --port 9212
```

容量示例接口：

```bash
.venv/bin/python -m uvicorn mock_upstreams.apps:capacity_app --host 127.0.0.1 --port 9960
```

Worker：

```bash
PYTHONPATH=backend .venv/bin/python -m app.worker
```

前端：

```bash
npm --prefix frontend run dev -- --port 5174 --strictPort
```

访问 `http://127.0.0.1:5174/#assessment`。API 文档位于 `http://127.0.0.1:8100/docs`；示例接口文档分别位于 9212、9960 端口的 `/docs`。没有 Worker 时只能查看数据，任务不会执行。五个进程独立运行，关闭浏览器不影响 Worker。用 Ctrl+C 停止各自终端，Worker 会等待已发起的请求完成。

## 示例接口

`mock_upstreams/` 中的两个 FastAPI 服务使用当前 JSON 示例响应，与正式接口采用相同的请求路径和字段。示例数据会随请求中的系统名称、组件、集群调整，但拓扑、推荐规格和曲线仍来自示例，页面会提示其仅供联调。详见 [mock_upstreams/README.md](mock_upstreams/README.md)。页面不再提供模拟模式或场景选项；评估 Worker 始终通过 HTTP 调用配置的接口。

重新选择 A：正在运行则关联旧执行，已结束则新建评估。历史任务只读。补充重试保留旧记录；不能直接重试的拓扑结构错误需重新完整评估。配置变化不会重置正在运行任务的预算。

## MySQL 与真实接口配置

只对准备好的目标数据库执行发布步骤；本仓库不包含创建用户、授权或删库脚本。API 和 Worker 必须使用相同环境变量。环境变量由 shell / systemd 注入，程序不自动读取 `.env`。

```bash
export DATABASE_URL='mysql+pymysql://USER:PASSWORD@HOST:3306/capacity_assessment?charset=utf8mb4'
export APP_ENVIRONMENT='intranet'
export PROFILE_URL='http://INTRANET_HOST:9212/osenv/metadata/profile'
export CAPACITY_URL='http://INTRANET_HOST:9960/osenv/cap/daily'
export ENABLE_REAL_MODE='true'
export UPSTREAM_SOURCE='production'
```

密码的 URL 特殊字符需编码。实际配置不要提交进 Git。所有环境均要求 MySQL、两个上游 URL 和显式启用开关。`UPSTREAM_SOURCE=sample` 会在页面显示示例数据提示。MySQL 应使用 InnoDB；调度通过短事务互斥与唯一键实现，不依赖 MySQL 8 的 SKIP LOCKED。

数据库结构由 `backend/migrations/` 中的 Alembic 版本迁移管理，版本表名为 `cap_schema_version`。`python -m app.release` 是发布时唯一的数据库准备命令：它检查已应用版本，仅执行缺少的迁移，再核对结构。API 和 Worker 启动时只读检查版本，版本不匹配会拒绝启动，不自行改表。

初始迁移创建 `cap_scheduler_gate`、`cap_batches`、`cap_system_runs`、`cap_batch_runs`、`cap_jobs` 和 `cap_request_logs`。这版按全新项目处理，**不迁移或删除旧表/旧数据**；目标库若已存在同名业务表，初始迁移会停止。请为首次上线准备没有这些表的 MySQL 库；库中其他系统的表不受影响。

发布顺序：备份数据库、停止 API 和 Worker、安装新版本依赖、设置 `DATABASE_URL`、执行 `python -m app.release`、确认成功后启动服务。首次发布和后续版本均使用同一命令；新迁移需先审查和在独立测试库验证。MySQL DDL 不能依赖事务整体回滚，迁移异常时先停止发布并从备份恢复或人工修复，不要直接重复尝试。这里的发布命令只准备数据库；当前项目仍由部署人员分别托管前端、API 和 Worker。

开发后续表结构变更时，在开发库生成迁移草稿：`PYTHONPATH=backend .venv/bin/alembic -c backend/alembic.ini revision --autogenerate -m "变更说明"`。必须审查生成的升级和回退语句，再提交迁移文件；发布命令只执行已经提交的迁移。

部署采用 Nginx 静态资源 + `/capacity-assessment/api/` 反代 FastAPI，Worker 独立托管。前端 `npm --prefix frontend run build` 输出 `frontend/dist`。页面不引用任何外网字体或 CDN 资源，全部使用本机系统字体栈，适用于完全隔离的内网环境。本文不表示远端部署已完成；具体服务器仍按公共运维文档确认。

## 系统画像（整合自 ruoyi）

“存量治理 / 系统画像”菜单已替换为整合自 `RuoYi-Vue` 的系统画像页面（组件拓扑、主机列表、集群关系、链路关系图 G6 拓扑、下载配置 / 读取文件 / 读取链路）。原容量版系统画像备份在 `docs/archive/SystemProfile-capacity-backup.vue`（配套样式 `docs/archive/profile-capacity-backup.css`）。

- 代码位置：`frontend/src/governance/system-profile/`（`SystemProfile.vue`、`api.js`、`linkTopology.js`、`mockData.js`、`topoDemo.js`、`JsonViewer.vue`、`profile-theme.css`）。
- **Mock 开关**：`frontend/src/governance/system-profile/api.js` 顶部 `USE_MOCK`（`true` 走本地 mock，`false` 走真实接口）；`USE_TOPO_DEMO` 控制是否注入“微服务”125 集群 / 275 链路的演示拓扑。
- 真实接口（`USE_MOCK=false`）不带任何前缀，直接请求站点根路径：`POST /proxy/profile_center/system/profile`，请求体 `{ systemId }`；下载配置 / 读取文件 / 读取链路为 `POST /proxy/profile_center/download/config`、`/proxy/profile_center/readconfig`、`/proxy/profile_center/config/readLink`。如需额外前缀可用 `VITE_PROFILE_API_BASE` 覆盖。
- 系统总览 / 我的治理点击系统跳转到画像时，会把系统英文 id 作为 `systemId` 传给 `getSystemProfile`；页面内点击系统名称仍可切换系统。
- 为在 Vue 3 + Vite 中运行，新增依赖 `element-plus`、`@antv/g6`、`sass`，并用本地 `JsonViewer.vue` 替代 `vue-json-viewer`。

## 关键语义

- 数量与机房来自画像节点，容量节点清单用于核对；集群跨机房拆行但只请求一次。
- 画像响应直接读取顶层 `组件拓扑`；容量成功响应读取 `data[请求组件名]` 数组的全部结果；每条都属于本次请求集群，按原顺序保存，不去重、不匹配其他集群、不合并规格或曲线。汇总表逐条列出规格，详情可切换结果查看曲线；画像机器数量只统计一次。
- 画像异常阻止该系统容量请求，有效系统和集群相互隔离。
- 容量接口 HTTP 200 且 `code=0001`、无评估正文时进入采集等待；HTTP 错误及未知 `code` 不按采集中处理。
- 首次 + 5 次采集重试；每个采集轮次另有最多 2 次技术重试，因此最坏 18 次 HTTP 请求。技术重试耗尽即终止，不跳到下一采集轮次。
- 每个请求有总耗时上限；等待不占并发位置。不同配置的活跃任务共享槽位时采用较低并发上限。
- 执行租约为请求超时加 30 秒。崩溃中断按技术错误计数，过期响应不能覆盖新领取者结果。外部调用不承诺严格恰好一次。
- 接口地址变化后，旧来源任务不会被新来源 Worker 执行；保留旧配置恢复或创建新评估。
- 磁盘原字段 `Filesystem space available` 按用户确认解释为“磁盘已用空间每日峰值（GB）”；曲线归属请求集群。CPU、内存原值展示，尺度与聚合口径待确认。
- 可选 `当前集群资源` 的 Total、cpu、memory、disk 已接入详情及 CSV，按每条结果独立展示：Total 为机器数、cpu 为总核数、memory 与 disk 为内存/磁盘总量（GB）；与画像数量不一致时提示核对，保留双方来源。推荐规格单机/集群口径未明，暂不计算节省率或剩余容量。
- 图表读取快照，不请求上游；缺点断线。时间范围以快照最后日期为基准。历史模拟任务保留只读，不能补充重试。
- 导出覆盖当前筛选全部结果，附来源与日期；系统画像失败可从独立系统状态清单导出。
- 响应限制 10 MiB；每次请求的响应摘要最多持久化 64 KiB，并记录原始字节数与截断标识。完整成功结果保存在结果快照，不打印在控制台。

## 验证命令

```bash
.venv/bin/ruff check backend
.venv/bin/ruff format --check backend
.venv/bin/pytest -q
.venv/bin/python -m compileall -q backend/app backend/migrations
npm --prefix frontend run lint
npm --prefix frontend run typecheck
npm --prefix frontend test
npm --prefix frontend run build
```

后端数据库测试只接受 `TEST_DATABASE_URL` 指定的独立 MySQL 测试服务（URL 的数据库名必须是 `capacity_assessment_test`），且需显式设置 `TEST_MYSQL_ALLOW_WRITES=yes`。测试会在该服务上创建并删除随机命名的临时库；未设置测试 URL 时跳过数据库用例，其余测试照常运行。测试不接触正式库。内网接口验证需由用户在目标环境完成。

## 目录

```text
backend/app/       配置、模型、适配、编排、API、Worker
backend/migrations/  版本化 MySQL 建表与后续迁移
backend/tests/     异常、重试、并发复用、恢复与导出测试
mock_upstreams/     两个 FastAPI 上游示例接口
mock_upstreams/samples/   两份接口响应示例
docs/               接口说明、设计文档与历史验证记录
frontend/src/      Vue 页面、独立组件、曲线辅助函数
frontend/src/governance/  治理菜单 Vue 组件、演示数据和样式
```

技术参考：[Vue TypeScript](https://vuejs.org/guide/typescript/overview)、[SQLAlchemy MySQL](https://docs.sqlalchemy.org/en/20/dialects/mysql.html)。

### 操作体验

首页只展示系统评估任务；系统选择收进“发起新评估”弹窗，可按板块或最近评估筛选，提交前显示预计新建/关联数量，实际关联结果由后端原子去重决定。已完成系统再次选择会创建新评估。

每个系统是一项独立任务。进入系统后按组件切换并查看各组件进度，再进入集群查看当前规格、推荐规格、历史趋势、逐次请求/响应和异常日志；系统画像请求也可单独查看。补充重试只重试该系统未完成项，成功结果保留来源。

任务中心支持系统名称/ID 与状态筛选，直接显示阶段、总体进度、成功数和异常数；筛选和分页在数据库执行，任务列表不读取完整容量结果。顶部“汇总结果”可选择评估批次，查看跨系统最终表格并导出当前筛选或系统状态。配置关闭或取消不会保存草稿；应用后仅影响新评估。历史趋势共用时间范围、缩放与日期联动，上一/下一集群保留当前页签和范围。CPU、内存保留接口原值及待确认口径，磁盘按已用空间每日峰值 GB 展示。

## 报告管理（整合自 ruoyi-cloud-ops）

新增一级菜单“报告管理”，下含两个二级菜单：**报告管理**（`#reports`）与 **AI审核管理**（`#audit-prompts`），代码位于 `frontend/src/governance/report-management/`，完整保留 ruoyi-cloud-ops 的页面逻辑与接口：

- 报告列表：筛选（系统 / 标题 / 月份 / 状态 / 快捷筛选）、分页、JIRA 任务状态与重试、初审/修订审核状态、上传新版本（DOCX）、确认定稿、详情弹窗（版本列表、审核结果、重新审核）。
- 报告详情（隐藏路由 `#/report-management/reports/:id`）、DOCX 预览（`#/report-management/preview/:versionId`，独立全屏页）、AI 审核工作台（`#/report-management/audit-workbench/:reportId?auditId=`，独立全屏页，含 DOCX 预览、审核记录 Markdown、报告 Agent 对话）。
- AI 审核管理：模型连接配置（列表、新增/编辑、初审/修订/对话模型绑定）与初始/修订审核提示词版本管理。
- 接口保持 `/report-management-api/**` 原路径（`api/report.js`、`api/auditPrompt.js`）；Vite 开发代理默认转发到 `http://127.0.0.1:8081`（可用 `VITE_REPORT_PROXY_TARGET` 覆盖），生产环境由 Nginx 将 `/report-management-api/` 反代到若依网关；如需额外前缀可设置 `VITE_REPORT_API_BASE`。若浏览器存在若依登录 Cookie `Admin-Token` 会自动携带 Authorization。
- 新增依赖 `@vue-office/docx` 用于 DOCX 预览；Element Plus 全局主题色统一为容量工作台青蓝色（`report-theme.css`）。

## 系统总览（四视角新版）

系统总览现由 `frontend/src/governance/SystemOverview.vue` 渲染（旧三视角页面保留在 `GovernanceMap.vue`，未删除），按「视角 → 模块 → 系统」展示，视角共四个：用户视角、平台视角、职能视角、大数据视角。

- 模块与系统清单在 `frontend/src/governance/map/overview-config.ts`：已配置用户视角（14 个模块、48 个系统，单列）、平台视角（7 个模块、43 个系统，前四个为 `columns: 2` 双列模块，后三个为单列）、职能视角（12 个模块、60 个系统，全部单列）、大数据视角（7 个模块、46 个系统，全部单列且 `size: "md"` 略宽模块）；模块不显示标题，只按列展示系统卡片（配置中的 `name` 仅作内部标识与无障碍文案）。
- 系统 `system_id` 来自 `frontend/src/governance/map/res.js`，由 `map/resSystems.ts` 按 `system_name`（忽略空格）匹配；用户视角 48 个、平台视角 43 个系统均已匹配（平台视角补充了 S日志云平台 LCP、S应用级服务监控 PM、T项目管理工具 PMT、S测试管理和分析工具 SAM、S文件传输平台 FSFT、S信运链系统 LKBC、S服务总线 SBCC、S分布式数据库 DDB、S云存储平台 DATABOX、S中间件管控系统 MDW、S云服务平台 CP、S AI应用原生开发平台 AIAP、S设计管理和分析工具 CCAS）。职能视角补充了 S机器人自动化 RPA、S卡产品服务系统 CPS、S信用卡中心档案管理系统 ARC、S培训内控管理系统 ICTMS、S IT外包管理系统 TOMS、S云计算运维平台 DCOS、T分中心座机录音系统 UAP，并按 res.js 修正了 5 个名称笔误（S参数管理系统→S参数管理平台、S点子审批系统→S电子审批系统、S授信管理系统→S授信业务管理系统、S手心欺诈风险防控系统→S授信欺诈风险防控系统、T策略网络优化→T网络策略优化）；大数据视角补充了 CBP、CAAP、HDP、HDPARCH 以及 SKYLENS、CAS、MDMS、VDSP、ASTRO、DICAS、AUTOML、DIGA、PARB、CKG、CEPS、MDM、MSFL、CTS、ODS、FDMS、ADM、RDM、CDM、SDM、XDWS、PPC、CRRS、RTMD、RE、USE、HDMS、RCCD、UDM。四个视角共 197 个系统全部匹配到 system_id。
- 展示规则：单列模块 4 格（不超过 4 个全部展示，超过 4 个展示前 3 个 + 第 4 个“……”）；双列模块 2×4 = 8 格（不超过 8 个全部展示，超过 8 个展示前 6 个 + 末行整行“……”）。鼠标悬浮 / 聚焦“……”弹出该模块全部系统。系统按异常数量降序稳定排序后再截取，保证有异常的系统优先排到外面；“……”上的角标为被省略系统的异常数之和。卡片内名称超出时显示省略号，悬浮通过 `title` 显示完整系统名。
- 异常数量仍调用 `POST /proxy/capacity_manager/cap/exp/statview`（`map/api.js`，`USE_MOCK` 当前为 `true` 使用 13 条示例异常数据便于演示角标与排序效果，接真实接口时改回 `false`），按 `system_name` 聚合（`systemId` 兜底）；点击系统跳转系统画像时携带 res.js 的 `system_id`。
- 页面布局：去掉原顶部 `wb-map-summary` 汇总卡，系统 / 模块 / 异常数量 / 治理视角四项指标移到 `wb-header` 右侧（`SystemOverview` 通过 `statsChange` 事件同步给 `App.vue`）；内容区锁定为 `calc(100vh - 56px)` 且 `overflow: hidden`，四个视角行按剩余高度均分、模块可收缩，1920×1080 / 1440×900 / 1366×768 下均无滚动条且不裁切；视角栏图标缩小到 24px（矮屏 20px），视角名竖排；每个视角行是独立圆角卡片并带各自主题色，模块盒与系统卡片按 8 套低饱和色调（`so-tone-1…8`）循环着色，异常系统为浅红底 + 红色角标；悬浮“……”的弹层通过 Teleport 挂到 body 避免被裁切；系统总览页隐藏右下角“演示记录”悬浮按钮。
- 样式在 `governance/system-overview.css`（覆盖 `map.css` 的外壳样式，保留旧页面不受影响）。

## 系统总览异常角标（旧版）

系统总览的三视角布局（用户 / 平台 / 职能，共 71 个系统）仍由 `frontend/src/governance/fixtures.json` 的 `governanceMapRows` 绘制；页面挂载时调用 `POST /proxy/capacity_manager/cap/exp/statview` 获取各系统异常数量：

- 接口返回 `{ code: '0000', data: [ { expNo, systemId, system_name } ] }`（生产可能 180+ 条），前端按 `system_name`（去空格）与 fixtures 中的 71 个系统匹配，只统计页面上展示的系统。
- `expNo > 0` 的系统在卡片右上角显示红色数字角标；顶部汇总同步展示匹配到的异常总数量。
- 点击系统跳转系统画像时，优先使用接口返回的真实 `systemId`（系统英文标识）作为 `systemId` 查询画像；未匹配到接口数据时退回 `systemByName(name).id`（fixtures.systems 中已登记的系统用其 `id`，其余为哈希生成的 `map-xxx`）。
- **Mock 开关**：`frontend/src/governance/map/api.js` 顶部 `USE_MOCK`（默认 `false` 走真实接口；改为 `true` 使用本地示例异常数据）。接口路径不带前缀，直接请求 `/proxy/capacity_manager/cap/exp/statview`，可选 `VITE_PROXY_API_BASE` 覆盖前缀。

## 报告管理 / 扩缩容报表

“报告管理”菜单下的二级菜单“扩缩容报表”（`#scaling`，原“缩扩容”）页面基于 RuoYi-Vue `capacityBrief` 复制扩展，代码位于 `frontend/src/governance/report-management/scaling/`（`index.vue`、`ClusterPanel.vue`、`api.js`）。

- 接口：`POST /proxy/capacity_manager/cap/deepanalyze`，请求体 `{ systemId }`，成功码支持 `200 / '200' / '0000'`；接口路径无前缀，可用 `VITE_PROXY_API_BASE` 覆盖。
- **Mock 开关**：`scaling/api.js` 顶部 `USE_MOCK`（默认 `false` 走真实接口；改为 `true` 使用内置示例数据，含巡检数据 / 使用率标识 / 集群组名）。
- 在容量简报能力（组件分组、集群 tab、当前集群资源 / 推荐规格 / 算法、本地集群信息、ECharts 数据曲线弹窗）基础上，额外展示 deepanalyze 返回的三个字段：
  - **集群使用率标识**：集群面板顶部状态徽标（异常/超负荷→红、预警/偏高→橙、正常→绿、其它→灰）。
  - **集群组名**：顶部信息 chip。
  - **参照集群巡检数据**：按节点 IP 展示 CPU 使用率（均值/峰值/P99/P97）、内存使用率（均值/峰值/P99）、存储使用率（使用率/可用/总量），悬浮可查看接口返回的全部统计项（含最小/最大/code）。
- 新增依赖 `echarts@^4.9.0`（与页面一致，ECharts 实例使用 `markRaw`）。

## 报告管理 / 日报管理

“报告管理”菜单下新增二级菜单“日报管理”（`#daily`），代码位于 `frontend/src/governance/report-management/daily/`（`index.vue`、`ClusterReport.vue`、`api.js`）。

- 接口：`POST /proxy/capacity_manager/cap/basicanalyze`，请求体 `{ systemId }`，成功码支持 `200 / '200' / '0000'`；接口路径无前缀，可用 `VITE_PROXY_API_BASE` 覆盖。
- 返回结构与扩缩容报表（`deepanalyze`）相近，但集群对象不含 `数据`（历史曲线）、`算法` 与 `推荐规格`，也没有顶层 `pm / total / vm` 汇总；页面所需的主机数、物理机/虚拟机、资源合计、状态分布均由前端按集群对象计算。
- 页面版式：报头左侧为四项汇总指标与状态分布环图，右侧仅展示描述文字（系统、报告日期、生成时间与自动摘要，不展示大标题）；主体采用与扩缩容报表一致的组件分组手风琴，默认仅展开第一个模块，支持一键展开 / 一键收起，组内按参照集群切换页签，详情展示当前集群资源、参照集群巡检节点水位卡（均值进度条 + 峰值刻度，悬浮查看全部统计项）及本地集群主机表。
- **Mock 开关**：`daily/api.js` 顶部 `USE_MOCK`（当前 `true` 使用与 basicanalyze 结构一致的示例数据；改为 `false` 走真实接口）。
