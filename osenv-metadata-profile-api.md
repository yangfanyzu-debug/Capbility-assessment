# 系统画像接口（/osenv/metadata/profile）

## 1. 接口说明

根据系统编码，查询目标系统的完整画像，包括系统基础信息、各类组件的拓扑节点、跨节点链路以及集群间归属关系，用于系统巡检、容量评估、变更管理等场景。

> **服务端域名/IP 注意点**：截图中的接口地址为 `http://10.2.64.36:9212/osenv/metadata/profile`，与 `/osenv/cap/daily`（端口 9960）不同；接入前请确认目标环境实际使用的域名或 IP。

响应体为统一信封，与 `/osenv/cap/daily` 一致，顶层恒定为 `code` + `data` 两个字段：

| `code` | 含义 | 响应内容 |
| --- | --- | --- |
| `0000` | 采集成功 | `data` 内为完整画像，见 4.1~4.5、第 5 节 |

本接口目前只观测到 `0000`；未知 `code` 一律按"数据不可用"处理。

## 2. 基本信息

| 项 | 值 |
| --- | --- |
| 请求地址 | `http://10.2.64.36:9212/osenv/metadata/profile` |
| 请求方式 | `POST` |
| 请求头 | `Content-Type: application/json` |
| 响应格式 | `application/json` |
| 调试页面 | 平台「系统画像」Tool BOX → 调试 |

## 3. 请求参数

### 3.1 Body 参数

| 名称 | 必填 | 类型 | 默认值 | 描述 |
| --- | --- | --- | --- | --- |
| systemId | true | string | `DSI` | 系统编码 |

> 默认值来自调试页表单；截图中实际测试使用的入参为 `systemId=BPC`。

### 3.2 请求示例

```json
{
  "systemId": "BPC"
}
```

## 4. 响应参数

### 4.1 顶层字段

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| code | string | 业务状态码，**恒定存在**。`0000` = 采集成功 |
| data | object | 画像正文，**仅 `code=0000` 时有效** |

`data` 内字段：

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| 基础信息 | object | 系统元数据，见 4.2 |
| 组件拓扑 | object | 各组件下的集群及其节点清单，见 4.3 |
| 链路 | array\<object\> | 节点间的连接关系（from → to），见 4.4 |
| 集群关系 | object | 集群层面的归属与说明，见 4.5 |

### 4.2 基础信息

| 字段 | 类型 | 示例 | 描述 |
| --- | --- | --- | --- |
| 主机房 | string | `北京东坝机房` | 系统主数据中心 |
| 数据中心 | array\<string\> | 9 个机房 | 系统涉及的全部机房/数据中心列表，包含主机房与灾备机房 |
| 系统名 | string | `s新核心_数据&应用服务` | 系统中文/标识名；可直接含 `&` 等特殊字符 |
| 系统简介 | string | `提供以查询处理和文件处理等为核心...` | 一段业务描述 |
| 系统重要性级别 | string | `A+` | 业务重要性等级；样例中观测到的取值 `A` 与 `A+`，其它取值需确认 |

### 4.3 组件拓扑

**两层嵌套对象**：`组件类型 → 集群名 → 节点数组`。

#### 4.3.1 物理/虚拟机节点（CANAL / ES / GREATDB / HADOOP / HAPROXY / KAFKA / MYSQL / NGINX / ZOOKEEPER / 容器云 / 应用）

节点对象通用字段：

| 字段 | 类型 | 示例 | 描述 |
| --- | --- | --- | --- |
| component | string | `dasp-plat-canal-server` | 节点上运行的组件实例名 |
| cpu | string | `32` | CPU 核数，**响应中以字符串形式返回**（注意：JSON 类型为 `string`，不是 `number`） |
| hostname | string | `bjb-dasp-canal-kzx-0001` | 主机名 |
| idc | string | `BJ-NFX` | 机房标识；本样例观测到的取值 `BJ-NFX` / `BJ-DB` / `HF` |
| ip | string | `26.131.162.1` | 节点 IP |
| memory | int | `64` | 内存大小（GB），**响应中以数字返回** |
| mtype | string | `V` | 机型/部署类型；样例中全部为 `V`，推测为「虚拟机」 |
| os | string | `Kylin Linux Advanced Server release V10 (Tercel)` | 操作系统版本 |

#### 4.3.2 微服务节点（`组件拓扑.微服务`）

字段集**与物理节点完全不同**——这是容器/k8s 上的服务级抽象：

| 字段 | 类型 | 示例 | 描述 |
| --- | --- | --- | --- |
| limitCPU | number | `4` | CPU 限制（核） |
| limitMemory | number | `8.192` | 内存限制（GB） |
| replica | number | `2` | 副本数 |
| serviceName | string | `auth-adapt-mcd` | 服务名 |

> 微服务的 key 用 `IDC@serviceName` 形态（如 `BJ-DB@auth-adapt-mcd`），不是普通集群名；解析时按 `@` 拆分。

#### 4.3.3 调试/杂项数据（`组件拓扑.测试`）

样例中观测到一个非生产组件 `测试`，字段集随意（样例为 `a` / `b`）。**这是平台自带的占位/调试数据**，接入时建议忽略，但解析逻辑上需保证不因字段集异常而崩。

### 4.4 链路

数组，每个元素表示一条从源到目标的连接：

| 字段 | 类型 | 示例 | 描述 |
| --- | --- | --- | --- |
| fnode | string | `dasp_ht_haproxy_4` | 起点节点 |
| snode | string | `dasp-azkaban-mgr-4d86` | 终点节点 |

> `fnode` / `snode` 既可以是物理节点 hostname，也可以是微服务 / 集群名（如 `dasp_ht_haproxy_4` 是 haproxy 集群名，`bjb-dasp-mysql-kzx` 也是集群名）。渲染成图时建议按拓扑结构自行映射。

### 4.5 集群关系

**嵌套对象**：`组件类型 → 集群对象数组`。

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| clusterName | string | 集群名（**注意：示例中 `CANAL` 出现两个 `clusterName` 完全相同的对象，疑似数据问题**，建议接入时按 `clusterName` 去重，或与后端确认） |
| nodes | array\<string\> | 集群包含的节点 hostname 列表 |
| desc | string | （**仅部分集群返回**）集群说明文字 |

> 样例中只有 `CANAL` / `ES` 两个组件类型启用了集群关系；其它组件类型虽然存在拓扑节点，但 `集群关系` 中无对应字段——这是真实的「部分配置」状态，不是字段缺失。**解析时按 `Object.keys(集群关系)` 迭代，不要假设所有 `组件拓扑` 的 key 都在 `集群关系` 里存在**。

## 5. 响应示例

完整样例见同目录 [`osenv-metadata-profile-response.sample.json`](osenv-metadata-profile-response.sample.json)。

节选（`//` 与 `/* */` 注释仅用于标注省略项，非接口内容；去掉注释后即为合法 JSON）：

```jsonc
{
  "code": "0000",
  "data": {
    "基础信息": {
      "主机房": "北京东坝机房",
      "数据中心": [
        "合肥灾备机房", "北京东坝机房", "合肥库房", "北京南法信机房",
        "深圳南湾机房", "深圳五联机房", "深圳五联机房1", "深圳五联机房2", "深圳五联机房3"
      ],
      "系统名": "s新核心_数据&应用服务",
      "系统简介": "提供以查询处理和文件处理等为核心的交易驱动型业务系统……",
      "系统重要性级别": "A+"
    },
    "组件拓扑": {
      "CANAL": {
        "bjb-dasp-canal-kzx": [
          /* 共 80 个节点；样例中每节点字段集同 4.3.1 */
          { "component": "dasp-plat-canal-server", "cpu": "32", "hostname": "bjb-dasp-canal-kzx-0001",
            "idc": "BJ-NFX", "ip": "26.131.162.1", "memory": 64, "mtype": "V",
            "os": "Kylin Linux Advanced Server release V10 (Tercel)" }
          /* ...省略 79 个... */
        ],
        "bjc-dasp-canal-kzx": [ /* 1 个节点 */ ],
        "hfa-dasp-canal-kzx": [ /* 1 个节点 */ ]
      },
      /* ...省略 ES / GREATDB / HADOOP / HAPROXY / KAFKA / MYSQL / NGINX / ZOOKEEPER / 容器云 / 应用 ... */
      "微服务": {
        "BJ-DB@auth-adapt-mcd": [
          { "limitCPU": 4, "limitMemory": 8.192, "replica": 2, "serviceName": "auth-adapt-mcd" }
        ]
        /* ... */
      },
      "测试": { "测试一": [ { "a": 1, "b": 2 }, { "a": 3, "b": 4 }, { "a": 5, "b": 6 } ] }
    },
    "链路": [
      { "fnode": "dasp_ht_haproxy_4", "snode": "dasp-azkaban-mgr-4d86" },
      { "fnode": "dasp_ht_haproxy_5", "snode": "dasp-app-mgr-d5c7" },
      { "fnode": "dasp_cym_haproxy_4", "snode": "bjc-dasp-mgr-7384" },
      { "fnode": "dasp_cym_haproxy_8", "snode": "bjc-dasp-mgr-3174" }
      /* ...省略 32 条... */
    ],
    "集群关系": {
      "CANAL": [
        {
          "clusterName": "dasp-canal-kzx",
          "nodes": ["bjb-dasp-canal-kzx", "bjc-dasp-canal-kzx", "hfa-dasp-canal-kzx"],
          "desc": "Canal集群用于数据同步，支持MySQL、Oracle等数据库的binlog解析和数据传输。"
        },
        {
          "clusterName": "dasp-canal-kzx",
          "nodes": ["bjb-dasp-canal-kzx", "bjc-dasp-canal-kzx", "hfa-dasp-canal-kzx"],
          "desc": "Canal集群用于数据同步，支持MySQL、Oracle等数据库的binlog解析和数据传输。"
          /* 注意：与上一条 clusterName 相同，疑似数据问题 */
        }
      ],
      "ES": [
        { "clusterName": "dasp-es-kzx",
          "nodes": ["bjb-dasp-es-kzx", "bjc-dasp-es-kzx", "hfa-dasp-es-kzx"] }
      ]
    }
  }
}
```

## 6. 返回码

| 返回码 | 描述 |
| --- | --- |
| 200 | 请求成功；业务状态由响应体顶层 `code` 表达（本接口目前只观测到 `0000`） |

调用方解析建议：

1. 先判 `code`：非 `0000` 按"数据不可用"处理。
2. 进 `0000` 后读 `data` 下的 `基础信息` / `组件拓扑` / `链路` / `集群关系`。
3. 防御性读取：`组件拓扑` / `链路` / `集群关系` 可能为空对象或数组，必须容忍。

## 7. 与 `/osenv/cap/daily` 的差异

| 维度 | `/osenv/cap/daily` | `/osenv/metadata/profile` |
| --- | --- | --- |
| 入参 | `systemId` / `module` / `clusterName` | 仅 `systemId` |
| 输出 | 容量评估（参照集群、推荐规格、90 天趋势等） | 系统画像（拓扑、链路、集群关系） |
| 数据规模 | 单集群级，单接口响应较小 | 全系统级，单接口响应可能上千节点 |
| `code` 取值 | `0000` 成功 / `0001` 采集中 | 目前只观测到 `0000`，采集等待未出现 |

## 8. 待确认事项

1. **非 200 时的响应结构**（如 `code` / `message`）未确认。
2. **CANAL 集群重复**：`集群关系.CANAL` 含两个 `clusterName` 完全相同（`dasp-canal-kzx`）的对象，疑似数据问题，与后端确认。
3. **`组件拓扑.测试`**：推测为平台调试占位数据，建议确认其是否会在生产系统的画像中出现并清理。
4. **`系统重要性级别` 取值枚举**：样例观测到 `A` / `A+`，是否还有 `B` / `C` 等需确认。
5. **`idc` 取值枚举**：样例观测到 `BJ-NFX` / `BJ-DB` / `HF`，与第一个接口返回的 `SZ-WL` 不同（不同系统/不同机房域）。
6. **链路 `fnode` / `snode` 的指向规则**：既包含物理 hostname 也包含集群名，是否有正式规范（例如必须是 `组件拓扑` 中实际存在的 key）需确认。
7. **中文 key + 特殊字符**：响应 key 全中文；系统名 `s新核心_数据&应用服务` 直接含 `&`，前端 URL 拼接 / CSV 导出等场景需注意。