import rawSource from "./res.js?raw";
import { normalizeSystemName } from "./overview";

export interface ResRecord {
  system_id?: string;
  system_name?: string;
  scene_name?: string;
  is_switch?: string;
  abnormal_idc?: string;
  switch_control?: number;
}

/**
 * res.js 是从服务端响应直接粘贴的 JS 对象字面量（let res = { code, data, ... }），
 * 这里转成 JSON 解析，既不改动原文件，也兼容以后替换成纯 JSON 或带 export default 的写法。
 */
function parseResSource(source: string): ResRecord[] {
  const text = source.replace(/^\uFEFF/, "").trim();
  if (!text) return [];
  const candidates: string[] = [text];
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end > start) {
    const literal = text
      .slice(start, end + 1)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "")
      .replace(/^(\s*)([A-Za-z_$][\w$]*)\s*:/gm, '$1"$2":')
      .replace(/,(\s*[}\]])/g, "$1");
    candidates.push(literal);
  }
  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      const data = Array.isArray(parsed)
        ? parsed
        : (parsed as { data?: unknown } | null)?.data;
      if (Array.isArray(data)) return data as ResRecord[];
    } catch {
      // 尝试下一种形态
    }
  }
  return [];
}

const idByName = new Map<string, string>();
for (const record of parseResSource(rawSource)) {
  const name = String(record.system_name ?? "").trim();
  const id = String(record.system_id ?? "").trim();
  if (!name || !id) continue;
  const key = normalizeSystemName(name);
  if (!idByName.has(key)) idByName.set(key, id);
}

export const RES_SYSTEM_COUNT = idByName.size;

/** 按 system_name 匹配 res.js 中的 system_id，忽略空格差异；未匹配返回空字符串 */
export function resolveSystemId(name: string): string {
  return idByName.get(normalizeSystemName(name)) ?? "";
}
