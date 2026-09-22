export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : `请求失败 (${response.status})，请检查输入或服务状态`,
    );
  }
  return response.json();
}
export const labels: Record<string, string> = {
  attention: "需要关注",
  queued: "排队中",
  running: "请求中",
  collecting: "采集中",
  retry_wait: "技术重试等待",
  success: "成功",
  incomplete: "结果不完整",
  failed: "失败",
  exhausted: "采集耗尽",
  skipped: "已跳过",
  profile_failed: "画像失败",
  completed: "已完成",
  partial: "部分异常",
  empty: "无可评估数据",
  interrupted: "执行中断",
};
export const label = (status: string) => labels[status] || status;
export const time = (value?: number | null) =>
  value
    ? new Date(value * 1000).toLocaleString("zh-CN", { hour12: false })
    : "—";
