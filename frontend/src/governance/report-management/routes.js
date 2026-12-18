/**
 * 报告管理隐藏路由（对应 ruoyi-cloud-ops 的 router 隐藏路由）：
 *   /report-management/reports/:id                 报告详情
 *   /report-management/preview/:versionId          DOCX 预览（独立页）
 *   /report-management/audit-workbench/:reportId   AI 审核工作台（独立页）
 *
 * 容量工作台没有 vue-router，用 hash 路由承载：
 *   #/report-management/reports/123
 *   #/report-management/preview/456
 *   #/report-management/audit-workbench/123?auditId=9
 */
export function reportRouteHref(path, query) {
  const search = new URLSearchParams();
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.append(key, String(value));
  });
  const suffix = search.toString();
  return `${window.location.pathname}${window.location.search}#${path}${
    suffix ? `?${suffix}` : ""
  }`;
}

export function openReportRoute(path, query) {
  window.open(reportRouteHref(path, query), "_blank", "noopener");
}

export function navigateToHash(hash) {
  window.location.hash = hash;
}
