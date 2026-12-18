export const USE_MOCK: boolean;
export interface ExpStatRow {
  expNo: number;
  systemId: string;
  system_name: string;
}
export function getExpStatview(): Promise<ExpStatRow[]>;
