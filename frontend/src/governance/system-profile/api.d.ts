export const USE_MOCK: boolean;
export const USE_TOPO_DEMO: boolean;
export function getSystemProfile(params?: { systemId?: string }): Promise<unknown>;
export function downloadConfigToLocal(data: Record<string, unknown>): Promise<unknown>;
export function readComponentConfig(data: Record<string, unknown>): Promise<unknown>;
export function readComponentLink(data: Record<string, unknown>): Promise<unknown>;
declare const _default: {
  getSystemProfile: typeof getSystemProfile;
  downloadConfigToLocal: typeof downloadConfigToLocal;
  readComponentConfig: typeof readComponentConfig;
  readComponentLink: typeof readComponentLink;
};
export default _default;
