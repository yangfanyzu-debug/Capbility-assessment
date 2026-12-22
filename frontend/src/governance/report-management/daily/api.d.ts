export const USE_MOCK: boolean;
export function getBasicAnalyze(systemId: string): Promise<unknown>;
export function pickPayload(res: unknown): unknown;
export function statusTone(text: unknown): string;
export const STATUS_LABELS: Record<string, string>;
export function hostCountOf(item: unknown): number;
export function normalizeReport(payload: unknown): {
  groups: unknown[];
  clusters: unknown[];
  totals: {
    groupCount: number;
    clusterCount: number;
    hostTotal: number;
    pm: number;
    vm: number;
    cpu: number;
    memory: number;
    disk: number;
    status: Record<string, number>;
  };
};
export function inspectionsOf(item: unknown): unknown[];
