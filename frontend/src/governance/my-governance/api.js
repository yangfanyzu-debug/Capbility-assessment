/**
 * 性能容量简报接口（整合自 RuoYi-Vue ruoyi-ui/src/api/tool/capacityBrief.js）
 *
 * 接口：POST {前缀}/proxy/capacity_manager/cap/summary
 * 入参：{ systemId }
 * 返回：{ code: '0000', data: { 组件类型: [ 集群对象... ] }, pm, total, vm }
 *
 * ============================ Mock 开关 ============================
 * USE_MOCK：
 *   true  → 走本地 mock（mockData.js 的 summaryRes），不区分 systemId
 *   false → 走真实后端 POST {前缀}/proxy/capacity_manager/cap/summary
 * 前缀优先级：VITE_CAPACITY_BRIEF_API_BASE > VITE_PROFILE_API_BASE > `${BASE_URL}api`
 *   （与系统画像保持一致；开发环境默认 /api，生产构建默认 /capacity-assessment/api）
 * ==================================================================
 */
import summaryRes from "./mockData.js";

export const USE_MOCK = true;

export const CAPACITY_BRIEF_API_BASE = (
  import.meta.env.VITE_CAPACITY_BRIEF_API_BASE ||
  import.meta.env.VITE_PROFILE_API_BASE ||
  `${import.meta.env.BASE_URL}api`
).replace(/\/+$/, "");

const SUCCESS_CODES = [200, "200", "0000"];

/**
 * 查询指定系统的性能容量汇总
 * @param {String} systemId 系统 ID
 * @returns {Promise<Object>} 原始返回（用 pickPayload 取载荷）
 */
export function getCapacitySummary(systemId) {
  if (USE_MOCK) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(JSON.parse(JSON.stringify(summaryRes))), 420);
    });
  }
  return fetch(`${CAPACITY_BRIEF_API_BASE}/proxy/capacity_manager/cap/summary`, {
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
      const code = body.code;
      if (!SUCCESS_CODES.includes(code)) {
        throw new Error(body.msg || "查询容量简报失败");
      }
    }
    return body;
  });
}

/**
 * 取接口载荷
 *
 * 载荷可能在 `data` 或 `rows`，`data` 只要不是 undefined / null 就用它
 * （空数组 `[]`、`0`、`''` 都算有值，不能用 `||` 判）。
 *
 * @param {Object} res 接口原始返回
 * @returns {*} 载荷，取不到时 null
 */
export function pickPayload(res) {
  if (!res || typeof res !== "object") {
    return null;
  }
  if (res.data !== undefined && res.data !== null) {
    return res.data;
  }
  if (res.rows !== undefined && res.rows !== null) {
    return res.rows;
  }
  return null;
}

/**
 * 把载荷整理成页面要用的分组结构
 *
 * - 只认「值是数组」的键（组件类型），顺序沿用后端返回顺序
 * - 每个分组补上 open（默认只有第一组展开）、activeItem（当前 tab 的集群对象）、clusterCount、hostTotal
 * - 顺带汇总物理机 / 虚拟机 / 总台数：后端给了 pm/total/vm 就用后端的，否则按主机明细累加
 *
 * @param {Object} payload 载荷
 * @returns {{ groups: Array, totals: Object }}
 */
export function normalizeSummary(payload) {
  const groups = [];
  if (payload && typeof payload === "object") {
    Object.keys(payload).forEach((key) => {
      const list = payload[key];
      if (!Array.isArray(list)) {
        return;
      }
      const items = list.filter((item) => item && typeof item === "object");
      if (!items.length) {
        return;
      }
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
        if (host && host.mtype === "v") {
          vm += 1;
        } else {
          pm += 1;
        }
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

/**
 * 单个集群的主机台数：优先「当前集群资源.Total」，没有就数主机明细
 * @param {Object} item 集群对象
 * @returns {Number}
 */
export function hostCountOf(item) {
  const res = item && item.当前集群资源;
  if (res && typeof res.Total === "number" && isFinite(res.Total)) {
    return res.Total;
  }
  return Array.isArray(item && item.本地集群信息) ? item.本地集群信息.length : 0;
}

/**
 * 集群的指标列表（按 数据 对象的键顺序，且必须是 [日期, 值] 两段式）
 * @param {Object} item 集群对象
 * @returns {String[]}
 */
export function metricsOf(item) {
  const data = item && item.数据;
  if (!data || typeof data !== "object") {
    return [];
  }
  return Object.keys(data).filter((key) => {
    const series = data[key];
    return Array.isArray(series) && series.length === 2 && Array.isArray(series[1]);
  });
}
