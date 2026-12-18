import request from "./request";

export function listModelConfigs() {
  return request({ url: "/report-management-api/model-configs", method: "get" });
}

export function saveModelConfig(id, data) {
  return request({
    url: id
      ? `/report-management-api/model-configs/${id}`
      : "/report-management-api/model-configs",
    method: id ? "put" : "post",
    data,
  });
}

export function saveModelBindings(data) {
  return request({
    url: "/report-management-api/model-configs/bindings",
    method: "put",
    data,
  });
}

export function getAiConfig() {
  return request({
    url: "/report-management-api/ai-config",
    method: "get",
  });
}

export function updateAiConfig(data) {
  return request({
    url: "/report-management-api/ai-config",
    method: "put",
    data,
  });
}

export function getActivePrompt(auditType) {
  return request({
    url: `/report-management-api/audit-prompts/${auditType}/active`,
    method: "get",
    // 未配置过的审核类型返回 404 属于正常空态，不弹错误提示
    headers: { showError: false },
  });
}

export function createPromptVersion(auditType, data) {
  return request({
    url: `/report-management-api/audit-prompts/${auditType}`,
    method: "post",
    data,
  });
}
