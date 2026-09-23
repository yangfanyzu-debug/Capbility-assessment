import {
  historyPeaks,
  recommendedParams,
  type ResourceApplication,
} from "./model";

export type Metric = "cpu" | "mem" | "disk";

export interface SimulationParams {
  type: string;
  cpu: number;
  mem: number;
  disk: number;
  count: number;
}

const moduleBase: Record<string, { cpu: number; mem: number }> = {
  "es-001": { cpu: 64, mem: 62 },
  "es-002": { cpu: 60, mem: 58 },
  "hbase-001": { cpu: 66, mem: 70 },
  "hbase-002": { cpu: 58, mem: 62 },
  "mysql-001": { cpu: 72, mem: 75 },
  "mysql-002": { cpu: 68, mem: 70 },
  "es-search": { cpu: 55, mem: 60 },
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function moduleLimits(app: ResourceApplication, module: string) {
  const max = { cpu: 0, mem: 0, disk: 0 };
  for (const equipment of app.equip) {
    const spec = equipment.spec.match(/(\d+)C(\d+)G(\d+)G/);
    if (!spec) continue;
    max.cpu = Math.max(max.cpu, Number(spec[1]));
    max.mem = Math.max(max.mem, Number(spec[2]));
    max.disk = Math.max(max.disk, Number(spec[3]));
  }
  return {
    cpu: max.cpu || 4,
    mem: max.mem || 16,
    disk: max.disk || 100,
    count: recommendedParams[module]?.countMax ?? 10,
  };
}

export function recommended(
  app: ResourceApplication,
  module: string,
): SimulationParams {
  const limits = moduleLimits(app, module);
  const item = recommendedParams[module];
  return {
    type: item?.type || "虚拟机",
    cpu: item?.cpu ?? limits.cpu,
    mem: item?.mem ?? limits.mem,
    disk: limits.disk,
    count: item?.count ?? limits.count,
  };
}

export function historySeries(
  app: ResourceApplication,
  module: string,
  index: number,
  metric: Metric,
): number[] {
  if (app.type === "扩容") return [];
  const base = moduleBase[module];
  const values =
    metric === "disk"
      ? Array.from({ length: 31 }, (_, i) => {
          const wave =
            Math.sin(i / 2.6 + index + 3) * 7 +
            Math.sin(i / 1.4 + 2.5 + index + 3) * 4 +
            Math.sin(i / 5 + 0.5 + index + 3) * 5;
          return clamp(45 + wave + (i / 30) * 5, 1, 96);
        })
      : Array.from({ length: 24 }, (_, i) => {
          const seed = index + (metric === "cpu" ? 1 : 2);
          const day =
            Math.exp(-((i - 11) ** 2) / 22) * 0.5 +
            Math.exp(-((i - 16) ** 2) / 14) * 0.45;
          const wave =
            Math.sin(i / 3 + seed) * 0.05 + Math.sin(i / 1.7 + seed + 1) * 0.04;
          return clamp(
            (base?.[metric] ?? (metric === "cpu" ? 52 : 56)) *
              (0.48 + day + wave),
            1,
            96,
          );
        });
  const target = historyPeaks[module]?.[metric];
  if (target == null) return values;
  const max = Math.max(...values);
  return values.map((value) => clamp((value * target) / max, 1, 96));
}

export function simulationSeries(
  app: ResourceApplication,
  module: string,
  index: number,
  metric: Metric,
  params: SimulationParams,
): number[] {
  const history = historySeries(app, module, index, metric);
  if (app.type === "扩容") {
    const baseline = history.length
      ? history
      : Array.from(
          { length: 24 },
          (_, i) =>
            50 +
            8 * Math.sin((i / 24) * Math.PI * 2) +
            4 * Math.sin((i / 24) * Math.PI * 4),
        );
    return baseline.map((value) => clamp(value, 15, 60));
  }
  const limits = moduleLimits(app, module);
  const typeFactor =
    params.type === "物理机" ? 1 : params.type === "虚拟机" ? 1.08 : 1.15;
  const factor =
    (limits[metric] / Math.max(params[metric], 1)) *
    (limits.count / Math.max(params.count, 1)) *
    typeFactor;
  return history.map((value) => clamp(value * factor, 1, 96));
}

export function riskLevel(values: number[]): "低风险" | "中风险" | "高风险" {
  const max = Math.max(0, ...values);
  return max >= 85 ? "高风险" : max >= 70 ? "中风险" : "低风险";
}
