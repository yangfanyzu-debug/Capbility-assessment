import type { ResultRow } from "./types";
export const outcomeLabel = (status: string) =>
  ({
    running: "评估进行中",
    completed: "全部成功",
    partial: "部分异常",
    failed: "全部失败",
    empty: "无可评估数据",
  })[status] || status;
export const specificWarnings = (warnings: string[]) =>
  warnings.filter((w) => w !== "使用率数值尺度和聚合口径待确认");
export function nextAction(row: ResultRow) {
  if (["failed", "exhausted", "incomplete"].includes(row.status)) {
    if (row.requests === 0) return "拓扑结构异常，请重新完整评估该系统";
    if (row.status === "incomplete")
      return "推荐字段缺失，先查看详情核对返回数据";
    return "查看错误原因，处理后可重试该系统未完成项";
  }
  if (row.status === "collecting") return "等待自动重试，无需重复开始评估";
  return "";
}
export function duration(seconds: number) {
  return seconds % 60 === 0 ? `${seconds / 60} 分钟` : `${seconds} 秒`;
}
