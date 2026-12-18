export const USE_MOCK: boolean;
export const CAPACITY_BRIEF_API_BASE: string;
export function getCapacitySummary(systemId: string): Promise<unknown>;
export function pickPayload(res: unknown): unknown;
export function normalizeSummary(payload: unknown): {
  groups: unknown[];
  totals: { pm: number; vm: number; total: number };
};
export function hostCountOf(item: unknown): number;
export function metricsOf(item: unknown): string[];
