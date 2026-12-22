/**
 * 扩缩容分析接口（基于 RuoYi-Vue capacityBrief 页面扩展）
 *
 * 接口：POST /proxy/capacity_manager/cap/deepanalyze
 * 入参：{ systemId }
 * 返回：{ code: '0000', data: { 组件类型: [ 集群对象... ] }, pm, total, vm }
 *   相比容量简报，集群对象多了三个字段：
 *     - 参照集群巡检数据: { IP: { CPU使用率: {...}, 内存使用率: {...}, 存储使用率: {...} } }
 *     - 集群使用率标识: '异常：使用率超负荷' 等
 *     - 集群组名: 'cims-cust-check-web@Kylin'
 *
 * ============================ Mock 开关 ============================
 * USE_MOCK：
 *   true  → 使用本地示例数据（含巡检数据 / 使用率标识 / 集群组名）
 *   false → 请求真实后端 POST /proxy/capacity_manager/cap/deepanalyze
 * ==================================================================
 */
export const USE_MOCK = false;

const PROXY_API_BASE = (import.meta.env.VITE_PROXY_API_BASE || "").replace(/\/+$/, "");
const SUCCESS_CODES = [200, "200", "0000"];

const DATES = [
  "2026-08-11", "2026-08-12", "2026-08-13", "2026-08-14", "2026-08-15",
  "2026-08-16", "2026-08-17", "2026-08-18", "2026-08-19", "2026-08-20",
];

const MOCK_DATA = {
  code: "0000",
  data: {
    ES: [
      {
        参照集群: "hfa-pay-elasticsearch-1@Redhat@pdata",
        参照集群巡检数据: {
          "21.225.125.17": {
            CPU使用率: { avg: 2.75, code: 1, max: 88.23, min: 1.49, p97: 2.83, p99: 20.75 },
            内存使用率: { avg: 40.06, code: 0, max: 49.24, min: 28.96, p99: 48.3 },
            存储使用率: { AvailableSize: 123.05, TotalSize: 129.91, code: 1, usage: 5.28 },
          },
          "21.225.125.183": {
            CPU使用率: { avg: 3.1, code: 0, max: 46.2, min: 1.2, p97: 3.4, p99: 18.6 },
            内存使用率: { avg: 38.5, code: 0, max: 47.1, min: 27.4, p99: 46.2 },
            存储使用率: { AvailableSize: 118.4, TotalSize: 129.91, code: 0, usage: 8.86 },
          },
        },
        同城集群: { "hfa-pay-elasticsearch-1@Redhat@pdata": 5 },
        当前集群资源: { Total: 5, cpu: 280, disk: 779856, memory: 2515, 物理机: 5, 虚拟机: 0 },
        推荐规格: { CPU: "2c", 内存: "2G", 磁盘: "2360Gb" },
        数据: {
          CPU使用率: [DATES, [0.42, 0.43, 0.41, 0.42, 0.41, 0.5, 0.46, 0.49, 0.47, 0.5]],
          "Filesystem space available": [DATES, [1885.72, 1885.91, 1885.76, 1885.9, 1885.91, 1885.99, 1885.97, 1886.07, 1886.05, 1885.89]],
          内存使用率: [DATES, [217.46, 217.49, 217.5, 217.51, 217.53, 218.52, 218.51, 218.53, 218.53, 218.55]],
        },
        本地集群信息: [
          { component: "pay-es", cpu: 64, disk: 243364, hostname: "hfa-pay-es-002-kzx", idc: "HF-ZB", ip: "27.129.2.174", memory: 503, mtype: "p", net_zone_code: "HF-ZB/SDN/ZH/SCYW", os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)", sn: "210235A3TH621AVM004", vip: null },
        ],
        算法: {
          CPU使用率: { 增速: 0.19, 建议值: "0.51 * 1.19/70 * 100=0.8670000000000001", 浮动比: 1.39, 阈值: 70 },
          "Filesystem space available": { 增速: 0, 建议值: "1886.14 * 1.0/80 * 100=2357.675", 浮动比: 1, 阈值: 80 },
          内存使用率: { 增速: 0.01, 建议值: "218.81 * 1.01/90 * 100=276.24762499999997", 浮动比: 1.01, 阈值: 80 },
        },
        集群使用率标识: "异常：使用率超负荷",
        集群组名: "cims-cust-check-web@Kylin",
      },
    ],
    NGINX: [
      {
        参照集群: "hfa-pay-nginx-1@Kylin@pdata",
        参照集群巡检数据: {
          "21.225.126.10": {
            CPU使用率: { avg: 12.4, code: 0, max: 35.2, min: 6.1, p97: 14.2, p99: 22.8 },
            内存使用率: { avg: 31.2, code: 0, max: 39.8, min: 25.1, p99: 38.5 },
            存储使用率: { AvailableSize: 52.3, TotalSize: 60, code: 0, usage: 12.8 },
          },
        },
        同城集群: { "hfa-pay-nginx-1@Kylin@pdata": 2 },
        当前集群资源: { Total: 2, cpu: 16, disk: 120, memory: 64, 物理机: 0, 虚拟机: 2 },
        推荐规格: { CPU: "4c", 内存: "8G", 磁盘: "60Gb" },
        数据: {
          CPU使用率: [DATES, [0.1, 0.11, 0.12, 0.11, 0.13, 0.12, 0.14, 0.13, 0.12, 0.12]],
          内存使用率: [DATES, [28.5, 28.8, 29.1, 29.3, 29.6, 30.1, 30.4, 30.6, 30.9, 31.2]],
        },
        本地集群信息: [
          { component: "pay-nginx", cpu: 8, disk: 60, hostname: "hfa-pay-nginx-01", idc: "HF-ZB", ip: "27.129.3.10", memory: 32, mtype: "v", net_zone_code: "HF-ZB/SDN/ZH/SCYW", os: "Kylin Linux", sn: "SN-NGINX-01", vip: "27.129.3.100" },
        ],
        算法: {
          CPU使用率: { 增速: 0.02, 建议值: "0.12 * 1.02/70 * 100=0.17485714285714286", 浮动比: 1.02, 阈值: 70 },
          内存使用率: { 增速: 0.01, 建议值: "31.2 * 1.01/80 * 100=39.39", 浮动比: 1.01, 阈值: 80 },
        },
        集群使用率标识: "正常",
        集群组名: "PAY-NGINX-A",
      },
    ],
  },
  pm: 6,
  total: 7,
  vm: 1,
};

/**
 * 查询指定系统的扩缩容分析数据
 * @param {String} systemId 系统 ID
 * @returns {Promise<Object>} 原始返回（用 pickPayload 取载荷）
 */
export function getDeepAnalyze(systemId) {
  if (USE_MOCK) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(JSON.parse(JSON.stringify(MOCK_DATA))), 420);
    });
  }
  return fetch(`${PROXY_API_BASE}/proxy/capacity_manager/cap/deepanalyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json;charset=utf-8" },
    body: JSON.stringify({ systemId }),
  }).then(async (response) => {
    const text = await response.text();
    let body = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = null;
    }
    if (!response.ok) {
      throw new Error((body && (body.msg || body.message)) || `请求失败 (${response.status})`);
    }
    if (body && typeof body === "object" && body.code !== undefined) {
      if (!SUCCESS_CODES.includes(body.code)) {
        throw new Error(body.msg || "查询扩缩容分析失败");
      }
    }
    return body;
  });
}

/**
 * 取接口载荷：载荷可能在 data 或 rows
 */
export function pickPayload(res) {
  if (!res || typeof res !== "object") return null;
  if (res.data !== undefined && res.data !== null) return res.data;
  if (res.rows !== undefined && res.rows !== null) return res.rows;
  return null;
}

/**
 * 把载荷整理成页面要用的分组结构
 */
export function normalizeSummary(payload) {
  const groups = [];
  if (payload && typeof payload === "object") {
    Object.keys(payload).forEach((key) => {
      const list = payload[key];
      if (!Array.isArray(list)) return;
      const items = list.filter((item) => item && typeof item === "object");
      if (!items.length) return;
      let hostTotal = 0;
      items.forEach((item) => {
        hostTotal += hostCountOf(item);
      });
      groups.push({
        key,
        items,
        clusterCount: items.length,
        hostTotal,
        open: groups.length === 0,
        activeItem: items[0],
      });
    });
  }

  let pm = 0;
  let vm = 0;
  let total = 0;
  groups.forEach((group) => {
    group.items.forEach((item) => {
      const hosts = Array.isArray(item.本地集群信息) ? item.本地集群信息 : [];
      hosts.forEach((host) => {
        if (host && host.mtype === "v") vm += 1;
        else pm += 1;
      });
      total += hosts.length;
    });
  });

  const pick = (v, fallback) => (typeof v === "number" && isFinite(v) ? v : fallback);
  return {
    groups,
    totals: {
      pm: pick(payload && payload.pm, pm),
      vm: pick(payload && payload.vm, vm),
      total: pick(payload && payload.total, total),
    },
  };
}

export function hostCountOf(item) {
  const res = item && item.当前集群资源;
  if (res && typeof res.Total === "number" && isFinite(res.Total)) return res.Total;
  return Array.isArray(item && item.本地集群信息) ? item.本地集群信息.length : 0;
}

export function metricsOf(item) {
  const data = item && item.数据;
  if (!data || typeof data !== "object") return [];
  return Object.keys(data).filter((key) => {
    const series = data[key];
    return Array.isArray(series) && series.length === 2 && Array.isArray(series[1]);
  });
}
