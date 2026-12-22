import { describe, expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import RecommendationValues from "./components/RecommendationValues.vue";

const assessment = (index: number, cpu: string) => ({
  index,
  recommendation: { CPU: cpu, 内存: "4G", 磁盘: "20Gb" },
  status: "success",
  note: "",
  warnings: [],
  last_dates: {},
});

describe("集群多条评估结果", () => {
  it("按序展示每条规格，即使内容重复也保留", async () => {
    const html = await renderToString(
      createSSRApp(RecommendationValues, {
        recommendation: {},
        resource: "CPU",
        assessments: [
          assessment(1, "2c"),
          assessment(2, "8c"),
          assessment(3, "2c"),
        ],
      }),
    );
    expect(html.match(/>2c</g)).toHaveLength(2);
    expect(html).toContain(">8c<");
    expect(html).toContain("结果 1");
    expect(html).toContain("结果 2");
    expect(html).toContain("结果 3");
    expect(html.indexOf("结果 1")).toBeLessThan(html.indexOf("结果 2"));
  });
  it("旧的单条推荐规格仍可展示", async () => {
    const html = await renderToString(
      createSSRApp(RecommendationValues, {
        recommendation: { CPU: "2c", 内存: "4G" },
      }),
    );
    expect(html).toContain("2c / 4G / —");
    expect(html).not.toContain("结果 1");
  });
});

// Resource totals must remain distinct from topology machine counts and single-node specs.
describe("当前集群资源", () => {
  it("保留零值并分别展示资源汇总和推荐规格", async () => {
    const { default: CurrentResourceComparison } =
      await import("./components/CurrentResourceComparison.vue");
    const html = await renderToString(
      createSSRApp(CurrentResourceComparison, {
        current: { Total: 12, cpu: 48, memory: 192, disk: 0 },
        recommendation: { CPU: "2c", 内存: "4G", 磁盘: "20Gb" },
      }),
    );
    for (const value of ["12", "48", "192", "0", "2c", "4G", "20Gb"]) {
      expect(html).toContain(`>${value}<`);
    }
    expect(html).toContain("接口汇总");
    expect(html).toContain("CPU 总核数");
    expect(html).toContain("GB");
    expect(html).toContain("单机/集群范围待确认");
    expect(html).not.toContain("单位待确认");
  });
  it("旧数据缺少字段时明确展示未提供", async () => {
    const { default: CurrentResourceComparison } =
      await import("./components/CurrentResourceComparison.vue");
    const html = await renderToString(
      createSSRApp(CurrentResourceComparison, { recommendation: {} }),
    );
    expect(html.match(/>未提供</g)).toHaveLength(4);
  });
});
