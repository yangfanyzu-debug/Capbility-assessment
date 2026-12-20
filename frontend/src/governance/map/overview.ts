import type { ViewDef } from "./overview-config";

/** 每行固定 4 个卡片位：单列模块 4 格，双列模块 2×4 = 8 格 */
export const SLOTS_PER_ROW = 4;
/** 单列模块系统数不超过该值时全部展示 */
export const ALL_VISIBLE_LIMIT = 4;
/** 单列模块超过 ALL_VISIBLE_LIMIT 时，外面展示前几个系统 */
export const OVERFLOW_VISIBLE_COUNT = 3;

export interface OverviewSystem {
  name: string;
  systemId: string;
  expNo: number;
}

export interface OverviewModule {
  key: string;
  name: string;
  /** 每行展示的列数（1 或 2） */
  columns: number;
  /** 单列模块宽度档位：md = 略宽模块（大数据视角） */
  size?: "md";
  /** 模块下全部系统（已按异常数量降序稳定排序） */
  systems: OverviewSystem[];
  /** 直接展示在模块外的系统 */
  visible: OverviewSystem[];
  /** 收进“……”里的系统 */
  overflow: OverviewSystem[];
  hasOverflow: boolean;
  /** 是否恰好占满 4 行（占满时卡片行在模块内均匀分布） */
  fillsHeight: boolean;
  /** 收进“……”的系统异常数量之和 */
  hiddenExp: number;
}

export interface OverviewView {
  key: string;
  label: string;
  code: string;
  modules: OverviewModule[];
  systemCount: number;
  expTotal: number;
}

export interface ExpStatInput {
  expNo?: number | string;
  systemId?: string;
  system_name?: string;
}

export interface ExpIndex {
  byName: Map<string, { expNo: number; systemId: string }>;
  byId: Map<string, number>;
}

/** 名称比较时忽略所有空白字符（如 “S MGM平台” 与 “SMGM平台”） */
export function normalizeSystemName(name: string): string {
  return name.replace(/\s+/g, "");
}

/** 以 system_name 为主、systemId 为辅聚合异常数量（同名多条累加） */
export function buildExpIndex(rows: ExpStatInput[]): ExpIndex {
  const byName = new Map<string, { expNo: number; systemId: string }>();
  const byId = new Map<string, number>();
  for (const row of rows) {
    const expNo = Number(row?.expNo) || 0;
    const systemId = String(row?.systemId ?? "").trim();
    const nameKey = normalizeSystemName(String(row?.system_name ?? ""));
    if (nameKey) {
      const prev = byName.get(nameKey);
      byName.set(nameKey, {
        expNo: (prev?.expNo ?? 0) + expNo,
        systemId: prev?.systemId || systemId,
      });
    }
    if (systemId) byId.set(systemId, (byId.get(systemId) ?? 0) + expNo);
  }
  return { byName, byId };
}

function expNoOf(index: ExpIndex, name: string, systemId: string): number {
  const byName = index.byName.get(normalizeSystemName(name));
  if (byName) return byName.expNo;
  if (systemId) return index.byId.get(systemId) ?? 0;
  return 0;
}

export function buildOverviewViews(
  views: ViewDef[],
  resolveId: (name: string) => string,
  expIndex: ExpIndex,
): OverviewView[] {
  return views.map((view) => {
    const modules = view.modules.map((def, moduleIndex) => {
      const systems: OverviewSystem[] = def.systems.map((name) => {
        const systemId = resolveId(name) || "";
        return { name, systemId, expNo: expNoOf(expIndex, name, systemId) };
      });
      const sorted = systems
        .map((system, index) => ({ system, index }))
        .sort((a, b) => b.system.expNo - a.system.expNo || a.index - b.index)
        .map((item) => item.system);
      const columns = def.columns === 2 ? 2 : 1;
      // 单列：4 格（满 4 全展示，>4 时 3 个 + 省略）；双列：8 格（满 8 全展示，>8 时 6 个 + 末行省略）
      const capacity = columns * SLOTS_PER_ROW;
      const overflowVisible = columns * OVERFLOW_VISIBLE_COUNT;
      const hasOverflow = sorted.length > capacity;
      const visible = hasOverflow ? sorted.slice(0, overflowVisible) : sorted;
      const overflow = hasOverflow ? sorted.slice(overflowVisible) : [];
      const rowsUsed =
        Math.ceil(visible.length / columns) + (hasOverflow ? 1 : 0);
      return {
        key: `${view.key}-${moduleIndex + 1}`,
        name: def.name,
        columns,
        size: def.size,
        systems: sorted,
        visible,
        overflow,
        hasOverflow,
        fillsHeight: rowsUsed >= SLOTS_PER_ROW,
        hiddenExp: overflow.reduce((total, system) => total + system.expNo, 0),
      };
    });
    return {
      key: view.key,
      label: view.label,
      code: view.code,
      modules,
      systemCount: modules.reduce((total, item) => total + item.systems.length, 0),
      expTotal: modules.reduce(
        (total, item) =>
          total + item.systems.reduce((sum, system) => sum + system.expNo, 0),
        0,
      ),
    };
  });
}
