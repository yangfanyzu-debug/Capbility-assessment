<script setup lang="ts">
import type { CurrentResources } from "../types";
defineProps<{
  current?: CurrentResources;
  recommendation: Record<string, string>;
}>();
const fields = [
  { key: "Total", label: "机器数", unit: "台", recommended: null },
  { key: "cpu", label: "CPU 总核数", unit: "核", recommended: "CPU" },
  { key: "memory", label: "内存总量", unit: "GB", recommended: "内存" },
  { key: "disk", label: "磁盘总容量", unit: "GB", recommended: "磁盘" },
] as const;
</script>
<template>
  <table class="spec-comparison">
    <caption class="sr-only">
      容量接口的当前集群资源和推荐规格
    </caption>
    <thead>
      <tr>
        <th>资源</th>
        <th>当前集群资源（接口汇总）</th>
        <th>接口推荐规格</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="field in fields" :key="field.key">
        <td>{{ field.label }}</td>
        <td>
          <template v-if="current?.[field.key] != null"
            ><span>{{ current[field.key] }}</span
            ><small class="resource-unit">{{ field.unit }}</small></template
          ><span v-else>未提供</span>
        </td>
        <td>
          {{
            field.recommended ? recommendation[field.recommended] || "—" : "—"
          }}
        </td>
      </tr>
    </tbody>
  </table>
  <p class="muted resource-comparison-note">
    当前资源为集群汇总。推荐规格的单机/集群范围待确认，暂不计算节省比例或容量余量。
  </p>
</template>
<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.resource-comparison-note {
  margin: 8px 0 16px;
}
.resource-unit {
  margin-left: 5px;
  font-size: 12px;
  color: var(--ink-2);
}
</style>
