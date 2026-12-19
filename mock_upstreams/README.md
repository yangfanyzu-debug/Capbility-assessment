# 上游示例接口

这两个独立 FastAPI 服务按 `samples/` 中的 JSON 返回系统画像和集群资源容量评估数据，供 HTTP 流程联调。拓扑、推荐规格和曲线均为示例，不能作为生产容量结论；所有系统暂时共用示例拓扑。容量接口保留样例中整个结果数组及其原顺序（包括重复内容），仅将组件键和本地节点调整为请求上下文，不会只返回第一条。服务每次请求读取 JSON，修改示例文件后无需重启。

在项目根目录运行（需安装 `backend/requirements.txt`）：

```bash
python3.11 -m uvicorn mock_upstreams.apps:profile_app --host 127.0.0.1 --port 9212
python3.11 -m uvicorn mock_upstreams.apps:capacity_app --host 127.0.0.1 --port 9960
```

两个接口均为 POST JSON：

- `/osenv/metadata/profile`：`{"systemId":"OQSS"}`，返回顶层 `基础信息`、`组件拓扑` 等字段。
- `/osenv/cap/daily`：`{"systemId":"OQSS","module":"CANAL","clusterName":"bjb-dasp-canal-kzx"}`，返回 `code=0000` 和 `data[请求组件]`。集群名必须存在于画像示例的对应组件中。

两个服务提供 `GET /health` 和 `/docs`。未知系统或组件/集群返回 HTTP 404；非法参数由 FastAPI 返回 422。内网连接生产接口时，只需切换评估 API 和 Worker 共用的 `PROFILE_URL`、`CAPACITY_URL`，不要运行这两个示例服务。
