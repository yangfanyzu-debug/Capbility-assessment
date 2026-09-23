import { describe, expect, it } from "vitest";
import { resourceApplications } from "./model";
import {
  historySeries,
  moduleLimits,
  recommended,
  riskLevel,
  simulationSeries,
} from "./simulation";

const remodel = resourceApplications["ITSM-2026-0812-001"];
const expansion = resourceApplications["ITSM-2026-0813-002"];

describe("resource application simulation", () => {
  it("uses the original module peaks and recommended parameters", () => {
    expect(Math.max(...historySeries(remodel, "es-001", 0, "cpu"))).toBe(30);
    expect(Math.max(...historySeries(remodel, "es-001", 0, "mem"))).toBe(50);
    expect(Math.max(...historySeries(remodel, "es-001", 0, "disk"))).toBe(60);
    expect(historySeries(remodel, "es-001", 0, "disk")).toHaveLength(31);
    expect(moduleLimits(remodel, "mysql-001").count).toBe(3);
    expect(recommended(remodel, "mysql-001")).toEqual({
      type: "虚拟机",
      cpu: 2,
      mem: 12,
      disk: 100,
      count: 3,
    });
  });

  it("keeps expansion history empty and its simulated peak within the demo bound", () => {
    expect(historySeries(expansion, "es-001", 0, "cpu")).toEqual([]);
    const curve = simulationSeries(
      expansion,
      "es-001",
      0,
      "cpu",
      recommended(expansion, "es-001"),
    );
    expect(curve).toHaveLength(24);
    expect(Math.max(...curve)).toBeLessThanOrEqual(60);
  });

  it("classifies risk at the original 70% and 85% thresholds", () => {
    expect(riskLevel([69])).toBe("低风险");
    expect(riskLevel([70])).toBe("中风险");
    expect(riskLevel([85])).toBe("高风险");
  });
});
