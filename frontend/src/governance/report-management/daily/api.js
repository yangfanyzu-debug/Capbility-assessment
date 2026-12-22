/**
 * 日报管理接口
 *
 * 接口：POST /proxy/capacity_manager/cap/basicanalyze
 * 入参：{ systemId }
 * 返回：{ code: '0000', data: { 组件类型: [ 集群对象... ] } }
 *
 * 与扩缩容报表（deepanalyze）返回结构相近，但集群对象中没有：
 *   - 数据（历史趋势曲线）
 *   - 算法（增速 / 建议值 / 阈值 / 浮动比）
 * 也没有顶层 pm / total / vm 汇总，页面所需汇总全部由前端按集群对象计算。
 *
 * ============================ Mock 开关 ============================
 * USE_MOCK：
 *   true  → 使用本地示例数据（结构同 basicanalyze 返回）
 *   false → 请求真实后端 POST /proxy/capacity_manager/cap/basicanalyze
 * ==================================================================
 */
export const USE_MOCK = false;

const PROXY_API_BASE = (import.meta.env.VITE_PROXY_API_BASE || "").replace(/\/+$/, "");
const SUCCESS_CODES = [200, "200", "0000"];

const INSPECTION_SAMPLE = {
  "21.225.125.17": {
    CPU使用率: { avg: 2.75, code: 1, max: 88.23, min: 1.49, p97: 2.83, p99: 20.75 },
    内存使用率: { avg: 40.06, code: 0, max: 49.24, min: 28.96, p99: 48.3 },
    存储使用率: { AvailableSize: 123.05, TotalSize: 129.91, code: 1, usage: 5.28 },
  },
  "21.225.125.183": {
    CPU使用率: { avg: 2.75, code: 1, max: 88.23, min: 1.49, p97: 2.83, p99: 20.75 },
    内存使用率: { avg: 40.06, code: 0, max: 49.24, min: 28.96, p99: 48.3 },
    存储使用率: { AvailableSize: 123.05, TotalSize: 129.91, code: 1, usage: 5.28 },
  },
};

const HOSTS_SAMPLE = [
  { component: "pay-es", cpu: 64, disk: 243364, hostname: "hfa-pay-es-002-kzx", idc: "HF-ZB", ip: "27.129.2.174", memory: 503, mtype: "p", net_zone_code: "HF-ZB/SDN/ZH/SCYW", os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)", sn: "210235A3TH621AVM004", vip: null },
  { component: "pay-es", cpu: 49, disk: 2548, hostname: "hfa-pay-es-005-kzx", idc: "HF-ZB", ip: "27.129.2.171", memory: 503, mtype: "p", net_zone_code: "HF-ZB/SDN/ZH/SCYW", os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)", sn: "2102310YJW6TK100076", vip: null },
  { component: "pay-es", cpu: 64, disk: 243364, hostname: "hfa-pay-es-003-kzx", idc: "HF-ZB", ip: "27.129.2.175", memory: 503, mtype: "p", net_zone_code: "HF-ZB/SDN/ZH/SCYW", os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)", sn: "210235A3TH621AVM00J5", vip: null },
  { component: "pay-es", cpu: 64, disk: 243364, hostname: "hfa-pay-es-001-kzx", idc: "HF-ZB", ip: "27.129.2.173", memory: 503, mtype: "p", net_zone_code: "HF-ZB/SDN/ZH/SCYW", os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)", sn: "2102310YJW6TK100074", vip: null },
  { component: "pay-es", cpu: 48, disk: 24279, hostname: "hfa-pay-es-004-kzx", idc: "HF-ZB", ip: "27.129.2.184", memory: 503, mtype: "p", net_zone_code: "HF-ZB/SDN/ZH/SCYW", os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)", sn: "2102310YJW6TK100092", vip: null },
];

const RESOURCE_SAMPLE = { Total: 5, cpu: 280, disk: 779856, memory: 2515, 物理机: 5, 虚拟机: 0 };

const MOCK_DATA = {
  code: "0000",
  data: {
    ES: [
      {
        参照集群: "hfa-pay-elasticsearch-1@Redhat@pdata",
        参照集群巡检数据: INSPECTION_SAMPLE,
        同城集群: { "hfa-pay-elasticsearch-1@Redhat@pdata": 5 },
        当前集群资源: RESOURCE_SAMPLE,
        本地集群信息: HOSTS_SAMPLE,
        集群使用率标识: "异常：使用率超负荷",
        集群组名: "cims-cust-check-web@Kylin",
      },
      {
        参照集群: "hfa-pay-elasticsearch-1@Redhat@pdata2",
        参照集群巡检数据: INSPECTION_SAMPLE,
        同城集群: { "hfa-pay-elasticsearch-1@Redhat@pdata": 5 },
        当前集群资源: RESOURCE_SAMPLE,
        本地集群信息: HOSTS_SAMPLE,
        集群使用率标识: "异常：使用率超负荷",
        集群组名: "cims-cust-check-web@Kylin",
      },
    ],
    DORIS: [
      {
        参照集群: "hfa-pay-elasticsearch-1@Redhat@pdata3",
        参照集群巡检数据: INSPECTION_SAMPLE,
        同城集群: { "hfa-pay-elasticsearch-1@Redhat@pdata3": 5 },
        当前集群资源: RESOURCE_SAMPLE,
        本地集群信息: HOSTS_SAMPLE,
        集群使用率标识: "异常：使用率超负荷",
        集群组名: "cims-cust-check-web@Kylin",
      },
    ],
  },
};

/**
 * 查询指定系统的月报数据
 * @param {String} systemId 系统 ID
 * @returns {Promise<Object>} 原始返回（用 pickPayload 取载荷）
 */
export function getBasicAnalyze(systemId) {
  if (USE_MOCK) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(JSON.parse(JSON.stringify(MOCK_DATA))), 420);
    });
  }
  return fetch(`${PROXY_API_BASE}/proxy/capacity_manager/cap/basicanalyze`, {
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
        throw new Error(body.msg || "查询日报数据失败");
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
 * 集群使用率标识语义分级：danger / warn / ok / neutral
 */
export function statusTone(text) {
  const value = String(text || "");
  if (!value) return "neutral";
  if (/异常|超负荷|超限|过高|不足|告警|风险/.test(value)) return "danger";
  if (/偏高|预警|关注|接近|紧张/.test(value)) return "warn";
  if (/正常|健康|合理|充足|平稳/.test(value)) return "ok";
  return "neutral";
}

export const STATUS_LABELS = {
  danger: "异常",
  warn: "预警",
  ok: "正常",
  neutral: "未标识",
};

export function hostCountOf(item) {
  const res = item && item.当前集群资源;
  if (res && typeof res.Total === "number" && isFinite(res.Total)) return res.Total;
  return Array.isArray(item && item.本地集群信息) ? item.本地集群信息.length : 0;
}

function num(v) {
  const n = Number(v);
  return isFinite(n) ? n : 0;
}

/**
 * 把载荷整理成月报页面使用的结构：
 *   groups  按组件类型分组（含 items / clusterCount / hostTotal）
 *   clusters 扁平集群列表（带 group / uid / tone / hostCount）
 *   totals  前端计算的汇总指标
 */
export function normalizeReport(payload) {
  const groups = [];
  const clusters = [];
  if (payload && typeof payload === "object") {
    Object.keys(payload).forEach((key) => {
      const list = payload[key];
      if (!Array.isArray(list)) return;
      const items = list.filter((item) => item && typeof item === "object");
      if (!items.length) return;
      const group = { key, items: [], clusterCount: items.length, hostTotal: 0 };
      items.forEach((item, index) => {
        const hosts = Array.isArray(item.本地集群信息) ? item.本地集群信息 : [];
        const hostCount = hostCountOf(item);
        const entry = {
          uid: `${key}-${index}`,
          group: key,
          item,
          hosts,
          hostCount,
          tone: statusTone(item.集群使用率标识),
        };
        group.items.push(entry);
        group.hostTotal += hostCount;
        clusters.push(entry);
      });
      groups.push(group);
    });
  }

  const totals = {
    groupCount: groups.length,
    clusterCount: clusters.length,
    hostTotal: 0,
    pm: 0,
    vm: 0,
    cpu: 0,
    memory: 0,
    disk: 0,
    status: { danger: 0, warn: 0, ok: 0, neutral: 0 },
  };

  clusters.forEach((entry) => {
    const item = entry.item;
    const res = (item && item.当前集群资源) || {};
    totals.hostTotal += entry.hostCount;
    totals.cpu += num(res.cpu);
    totals.memory += num(res.memory);
    totals.disk += num(res.disk);
    totals.status[entry.tone] = (totals.status[entry.tone] || 0) + 1;
    if (entry.hosts.length) {
      entry.hosts.forEach((host) => {
        if (host && host.mtype === "v") totals.vm += 1;
        else totals.pm += 1;
      });
    } else {
      totals.pm += num(res.物理机);
      totals.vm += num(res.虚拟机);
    }
  });

  return { groups, clusters, totals };
}

/**
 * 参照集群巡检数据 → 节点数组
 */
export function inspectionsOf(item) {
  const raw = item && item.参照集群巡检数据;
  if (!raw || typeof raw !== "object") return [];
  return Object.keys(raw).map((ip) => {
    const data = raw[ip] || {};
    return {
      ip,
      cpu: data.CPU使用率 || null,
      memory: data.内存使用率 || null,
      storage: data.存储使用率 || null,
    };
  });
}
