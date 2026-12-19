/**
 * 报告管理接口请求封装（对应 ruoyi-cloud-ops 的 @/utils/request）
 *
 * - 接口路径保持原样：/report-management-api/**
 * - 默认同源请求；可用 VITE_REPORT_API_BASE 指定后端网关前缀（如 /prod-api）
 * - 若本机存在若依登录 Cookie（Admin-Token）会自动带上 Authorization
 */
import { ElMessage } from "element-plus";

export const REPORT_API_BASE = (
  import.meta.env.VITE_REPORT_API_BASE || ""
).replace(/\/+$/, "");

function getToken() {
  const match = document.cookie.match(/(?:^|;\s*)Admin-Token=([^;]+)/);
  if (match) return decodeURIComponent(match[1]);
  try {
    return localStorage.getItem("Admin-Token") || "";
  } catch {
    return "";
  }
}

function buildQuery(params) {
  if (!params || typeof params !== "object") return "";
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.append(key, String(value));
  });
  return search.toString();
}

function showError(message) {
  ElMessage({ message, type: "error", duration: 5000 });
}

export default async function request({
  url,
  method = "get",
  params,
  data,
  headers = {},
}) {
  const show = headers.showError !== false;
  let full = `${REPORT_API_BASE}${url}`;
  const query = buildQuery(params);
  if (query) full += (full.includes("?") ? "&" : "?") + query;

  const init = { method: String(method).toUpperCase(), headers: {} };
  const token = getToken();
  if (token) init.headers.Authorization = `Bearer ${token}`;

  if (typeof FormData !== "undefined" && data instanceof FormData) {
    init.body = data;
  } else if (data !== undefined) {
    init.headers["Content-Type"] = "application/json;charset=utf-8";
    init.body = JSON.stringify(data);
  }

  let response;
  try {
    response = await fetch(full, init);
  } catch (error) {
    if (show) showError("后端接口连接异常");
    throw error;
  }

  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const message =
      (body && (body.msg || body.message || body.detail)) ||
      `系统接口${response.status}异常`;
    if (show) showError(message);
    const error = new Error(message);
    error.response = { status: response.status, data: body };
    throw error;
  }

  if (body && typeof body === "object" && body.code !== undefined) {
    const code = body.code || 200;
    if (code !== 200) {
      const message = body.msg || "请求失败";
      if (show) showError(message);
      const error = new Error(message);
      error.response = { status: code, data: body };
      throw error;
    }
  }

  return body;
}
