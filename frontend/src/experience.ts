import type { ResultRow } from "./types";
import { label } from "./api";
export const outcomeLabel = (status: string) => label(status);
export const specificWarnings = (warnings: string[]) =>
  warnings.filter((w) => w !== "使用率数值尺度和聚合口径待确认");
export function nextAction(row: ResultRow) {
  if (["failed", "exhausted", "incomplete"].includes(row.status)) {
    if (row.requests === 0) return "拓扑结构异常，请重新完整评估该系统";
    if (row.status === "incomplete")
      return "推荐字段缺失，请联系数据提供方核对返回数据";
    return "查看错误原因，处理后可重试该系统未完成项";
  }
  if (row.status === "collecting") return "等待自动重试，无需重复开始评估";
  return "";
}
export function duration(seconds: number) {
  return seconds % 60 === 0 ? `${seconds / 60} 分钟` : `${seconds} 秒`;
}
export function preferredModule(
  current: string,
  components: { module: string; skipped: boolean }[],
) {
  if (components.some((item) => item.module === current)) return current;
  return (
    components.find((item) => !item.skipped)?.module ||
    components[0]?.module ||
    ""
  );
}
