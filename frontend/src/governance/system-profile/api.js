/**
 * 系统画像接口（整合自 ruoyi-ui/src/api/tool/systemProfile.js）
 *
 * ============================ Mock 开关 ============================
 * USE_MOCK：
 *   true  → 系统画像 + 组件配套操作（下载配置 / 读取文件 / 读取链路）全部走本地 mock 数据
 *   false → 全部走真实后端接口（地址见下方 PROFILE_API_BASE）
 * USE_TOPO_DEMO：
 *   true  → 在画像里注入「微服务」生产规模演示拓扑（125 集群 / 275 链路）
 *   false → 使用原始示例数据（微服务只有 3 条链路 / 4 个节点）
 * ==================================================================
 */
import systemProfileRes from "./mockData.js";
import { buildTopoDemoProfile } from "./topoDemo.js";

export const USE_MOCK = false;
export const USE_TOPO_DEMO = false;

/**
 * 真实接口前缀：
 *   默认不加任何前缀，直接请求站点根路径下的 /proxy/profile_center/*，
 *   例如 POST /proxy/profile_center/system/profile（由 Nginx 反代到画像/配置中心服务）。
 *   如需额外前缀可在 .env.local 设置 VITE_PROFILE_API_BASE 覆盖。
 */
const PROFILE_API_BASE = (
  import.meta.env.VITE_PROFILE_API_BASE || ""
).replace(/\/+$/, "");

const MOCK_PROFILE = {
  code: 200,
  msg: "success",
  data: USE_TOPO_DEMO
    ? buildTopoDemoProfile(systemProfileRes)
    : systemProfileRes,
};

// mock：从源端下载资源配置
const MOCK_DOWNLOAD_CONFIG = {
  code: "0000",
  data: "node: 26.131.49.188 successs",
};

// mock：组件配套文件读取（content 里刻意保留 \n 与 \t，用来验证弹窗不重排格式）
const MOCK_READ_CONFIG = {
  code: "0000",
  msg: "success",
  data: [
    {
      filename: "26.131.49.188",
      content:
        "# /etc/nginx/nginx.conf\n" +
        "user  nginx;\n" +
        "worker_processes  auto;\n" +
        "\n" +
        "events {\n" +
        "\tworker_connections  10240;\n" +
        "}\n" +
        "\n" +
        "http {\n" +
        "\tinclude       mime.types;\n" +
        "\tdefault_type  application/octet-stream;\n" +
        "\tlog_format  main  '$remote_addr - $remote_user [$time_local] \"$request\" '\n" +
        "\t                  '$status $body_bytes_sent \"$http_referer\" '\n" +
        '\t                  \'"$http_user_agent" "$http_x_forwarded_for"\';\n' +
        "\n" +
        "\t# 上游服务\n" +
        "\tupstream app_backend {\n" +
        "\t\tserver 26.131.49.101:8080  weight=5 max_fails=3 fail_timeout=10s;\n" +
        "\t\tserver 26.131.49.188:8080  weight=5 max_fails=3 fail_timeout=10s;\n" +
        "\t\tkeepalive 64;\n" +
        "\t}\n" +
        "\n" +
        "\tserver {\n" +
        "\t\tlisten       80;\n" +
        "\t\tserver_name  _;\n" +
        "\n" +
        "\t\tlocation / {\n" +
        "\t\t\tproxy_pass   http://app_backend;\n" +
        "\t\t\tproxy_set_header   Host             $host;\n" +
        "\t\t\tproxy_set_header   X-Real-IP        $remote_addr;\n" +
        "\t\t\tproxy_set_header   X-Forwarded-For  $proxy_add_x_forwarded_for;\n" +
        "\t\t\tproxy_read_timeout 60s;\n" +
        "\t\t}\n" +
        "\t}\n" +
        "}\n",
    },
    {
      filename: "26.131.49.101",
      content:
        "# /etc/nginx/conf.d/upstream.conf\n" +
        "upstream auth_service {\n" +
        "\tserver 26.131.49.101:9001;\n" +
        "\tserver 26.131.49.188:9001;\n" +
        "}\n" +
        "\n" +
        "server {\n" +
        "\tlisten 9001;\n" +
        "\tlocation /auth {\n" +
        "\t\tproxy_pass http://auth_service;\n" +
        "\t}\n" +
        "}\n",
    },
    {
      filename: "pay-gateway@prod",
      content: JSON.stringify(
        {
          "eureka.client.httpPing.enable": true,
          "eureka.client.httpPing.retryCount": 2,
          "eureka.client.service-url.defaultZone":
            "http://eureka-kzx1:8761/eureka/",
          "spring.datasource.url":
            "jdbc:mysql://bjb-dasp-mysql-kzx:3306/pay?useUnicode=true",
          "server.port": 8080,
          logging: { level: { root: "INFO", "com.cncb": "DEBUG" } },
          "thread-pool": { core: 8, max: 32, queue: 200 },
        },
        null,
        2,
      ),
    },
  ],
};

// mock：读取配置文件中的链路信息
const MOCK_READ_LINK = {
  code: "0000",
  msg: "success",
  data: {
    clusterName: "bjb-dasp-nginx-kzx",
    updateTime: "2026-11-09 21:05:12",
    nodes: [
      {
        node: "bjb-dasp-nginx-kzx@bjb-nginx-lb",
        type: "NGINX",
        ip: "26.131.49.188",
        upstreams: [
          { target: "bjb-dasp-app-kzx@bjb-app-01", port: 8080, weight: 5 },
          { target: "bjb-dasp-app-kzx@bjb-app-02", port: 8080, weight: 5 },
        ],
      },
      {
        node: "bjb-dasp-app-kzx@bjb-app-01",
        type: "JAVA微服务",
        ip: "26.131.49.101",
        upstreams: [
          { target: "bjb-dasp-mysql-kzx@bjb-mysql-m", port: 3306, weight: 1 },
        ],
      },
    ],
  },
};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

async function request(path, { method = "GET", params, body } = {}) {
  let url = `${PROFILE_API_BASE}${path}`;
  if (params && Object.keys(params).length) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        search.append(key, String(value));
      }
    });
    const query = search.toString();
    if (query) url += (url.includes("?") ? "&" : "?") + query;
  }
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`请求失败 (${response.status})`);
  }
  const data = await response.json();
  if (data && typeof data === "object" && data.code !== undefined) {
    const okCodes = [200, "200", "0000"];
    if (!okCodes.includes(data.code)) {
      throw new Error(data.msg || "获取系统画像数据失败");
    }
  }
  return data;
}

/**
 * 获取系统画像数据
 * @param {Object} params - { systemId } 系统英文标识（由系统总览跳转或页面搜索带入）
 */
export function getSystemProfile(params) {
  if (USE_MOCK) {
    return delay(300).then(() => clone(MOCK_PROFILE));
  }
  // 真实接口：POST /proxy/profile_center/system/profile，请求体 { systemId }
  return request("/proxy/profile_center/system/profile", {
    method: "POST",
    body: { ...(params || {}) },
  });
}

/**
 * 从源端下载资源配置至本地
 * @param {Object} data - { systemId, module, clusterName, refresh }
 *    refresh 默认 1（强制刷新，不吃源端缓存）
 * @returns { code: '0000', data: 'node: xxx successs' }
 */
export function downloadConfigToLocal(data) {
  if (USE_MOCK) {
    return delay(600).then(() => ({ ...MOCK_DOWNLOAD_CONFIG }));
  }
  return request("/proxy/profile_center/download/config", {
    method: "POST",
    body: Object.assign({ refresh: 1 }, data),
  });
}

/**
 * 组件配套文件读取
 * @param {Object} data - { systemId, module, clusterName }
 * @returns { code: '0000', msg, data: [ { filename, content } ] }
 *    content 是文件原文（含 \n \t），展示时**不能**重排格式
 */
export function readComponentConfig(data) {
  if (USE_MOCK) {
    return delay(600).then(() => clone(MOCK_READ_CONFIG));
  }
  return request("/proxy/profile_center/readconfig", {
    method: "POST",
    body: data,
  });
}

/**
 * 读取配置文件中的链路信息
 * @param {Object} data - { systemId, module, clusterName }
 * @returns { code: '0000', data: <JSON 对象> }
 */
export function readComponentLink(data) {
  if (USE_MOCK) {
    return delay(600).then(() => clone(MOCK_READ_LINK));
  }
  return request("/proxy/profile_center/config/readLink", {
    method: "POST",
    body: data,
  });
}

export default {
  getSystemProfile,
  downloadConfigToLocal,
  readComponentConfig,
  readComponentLink,
};
