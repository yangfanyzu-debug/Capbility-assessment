import { describe, expect, it } from "vitest";
import { rangePoints, segments } from "./chart";
describe("historical chart data", () => {
  it("keeps gaps and never bridges missing calendar days", () => {
    const points = [
      { date: "2026-01-01", value: 1 },
      { date: "2026-01-02", value: null },
      { date: "2026-01-03", value: 2 },
      { date: "2026-01-06", value: 3 },
    ];
    expect(segments(points).map((x) => x.length)).toEqual([1, 1, 1]);
  });
  it("uses snapshot date rather than wall clock for range", () => {
    const points = [
      { date: "2020-01-01", value: 1 },
      { date: "2020-01-07", value: 2 },
      { date: "2020-01-08", value: 3 },
    ];
    expect(rangePoints(points, 7)).toHaveLength(2);
    expect(rangePoints(points, 0)).toHaveLength(3);
  });
});
