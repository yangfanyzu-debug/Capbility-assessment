/**
 * 系统总览 - 容量异常统计接口
 *
 * 接口：POST /proxy/capacity_manager/cap/exp/statview
 * 返回：{ code: '0000', data: [ { expNo: 异常数量, systemId: 'ARMS', system_name: 'S行政报账管理系统' }, ... ] }
 *   生产上 data 可能有 180+ 条（含系统总览未展示的系统），页面只按 system_name 与 overview-config.ts 中配置的系统匹配。
 *
 * ============================ Mock 开关 ============================
 * USE_MOCK：
 *   true  → 使用本地示例异常数据（便于离线查看角标效果，当前为 true 用于演示异常系统）
 *   false → 请求真实后端 POST /proxy/capacity_manager/cap/exp/statview
 * ==================================================================
 */
export const USE_MOCK = false;

// 接口路径不带任何前缀（由 Nginx 直接反代 /proxy/**）；如需前缀可设置 VITE_PROXY_API_BASE
const PROXY_API_BASE = (import.meta.env.VITE_PROXY_API_BASE || "").replace(
  /\/+$/,
  "",
);

const SUCCESS_CODES = [200, "200", "0000"];

const MOCK_STATVIEW = {
  code: "0000",
  data: [
    { expNo: 6, systemId: "SCMS", system_name: "S内容管理系统" },
    { expNo: 3, systemId: "NEWMEDIA", system_name: "S公众平台" },
    { expNo: 2, systemId: "PAY", system_name: "S支付平台" },
    { expNo: 5, systemId: "PCCMT", system_name: "S容器云平台" },
    { expNo: 2, systemId: "IPCC", system_name: "S全IP智慧坐席平台" },
    { expNo: 4, systemId: "SASP", system_name: "S账务平台" },
    { expNo: 8, systemId: "APEX", system_name: "S电子审批系统" },
    { expNo: 2, systemId: "SECM", system_name: "T堡垒机" },
    { expNo: 3, systemId: "SCAMP", system_name: "S自助数据运营系统" },
    { expNo: 2, systemId: "CACP", system_name: "S教练机器人系统" },
    { expNo: 3, systemId: "XDWS", system_name: "S信用卡数据仓库文件接口系统" },
    { expNo: 1, systemId: "BDOPS", system_name: "S大数据运营管理系统" },
    { expNo: 4, systemId: "ARMS", system_name: "S行政报账管理系统" },
  ],
};

/**
 * 查询异常数量统计
 * @returns {Promise<Array<{expNo:number, systemId:string, system_name:string}>>}
 */
export function getExpStatview() {
  if (USE_MOCK) {
    return new Promise((resolve) => {
      setTimeout(
        () => resolve(MOCK_STATVIEW.data.map((item) => ({ ...item }))),
        260,
      );
    });
  }
  return fetch(`${PROXY_API_BASE}/proxy/capacity_manager/cap/exp/statview`, {
    method: "POST",
    headers: { "Content-Type": "application/json;charset=utf-8" },
    body: JSON.stringify({}),
  }).then(async (response) => {
    const text = await response.text();
    let body = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = null;
    }
    if (!response.ok) {
      throw new Error(
        (body && (body.msg || body.message)) || `请求失败 (${response.status})`,
      );
    }
    if (body && typeof body === "object" && body.code !== undefined) {
      if (!SUCCESS_CODES.includes(body.code)) {
        throw new Error(body.msg || "获取异常数量失败");
      }
    }
    const data = body && body.data;
    return Array.isArray(data) ? data : [];
  });
}
