import { describe, it, expect } from "vitest";
import {
  specificWarnings,
  duration,
  outcomeLabel,
  preferredModule,
} from "./experience";
import { windowPoints } from "./chart";
describe("评估体验", () => {
  it("只移除公共口径提示", () =>
    expect(
      specificWarnings(["使用率数值尺度和聚合口径待确认", "缺失磁盘"]),
    ).toEqual(["缺失磁盘"]));
  it("时间单位和结果状态", () => {
    expect(duration(600)).toBe("10 分钟");
    expect(duration(2)).toBe("2 秒");
    expect(outcomeLabel("partial")).toBe("部分异常");
  });
  it("不同数据覆盖使用相同时间窗口", () => {
    const points = [
      { date: "2026-09-01", value: 1 },
      { date: "2026-09-09", value: 2 },
      { date: "2026-09-10", value: null },
    ];
    expect(windowPoints(points, 0, 50, "2026-09-10", "2026-09-01")).toEqual(
      points.slice(1),
    );
    expect(windowPoints(points, 1, 100, "2026-09-10")).toEqual(points.slice(2));
    expect(windowPoints([], 30, 100, "")).toEqual([]);
  });
  it("画像完成后自动选择首个可评估组件", () => {
    expect(preferredModule("", [])).toBe("");
    expect(
      preferredModule("", [
        { module: "微服务", skipped: true },
        { module: "ES", skipped: false },
      ]),
    ).toBe("ES");
    expect(
      preferredModule("MYSQL", [
        { module: "ES", skipped: false },
        { module: "MYSQL", skipped: false },
      ]),
    ).toBe("MYSQL");
  });
});
