<script setup lang="ts">
import { computed } from "vue";
import type { AssessmentSummary } from "../types";
const props = defineProps<{
  assessments?: AssessmentSummary[];
  recommendation: Record<string, string>;
  resource?: string;
}>();
const values = computed(() =>
  props.assessments?.length
    ? props.assessments
    : [{ index: 1, recommendation: props.recommendation }],
);
const text = (spec: Record<string, string>) =>
  props.resource
    ? spec[props.resource] || "—"
    : ["CPU", "内存", "磁盘"].map((key) => spec[key] || "—").join(" / ");
</script>
<template>
  <div class="recommendation-values">
    <div v-for="assessment in values" :key="assessment.index">
      <small v-if="values.length > 1">结果 {{ assessment.index }}</small>
      <span>{{ text(assessment.recommendation) }}</span>
    </div>
  </div>
</template>
<style scoped>
.recommendation-values {
  display: grid;
  gap: 7px;
}
.recommendation-values > div {
  display: flex;
  gap: 8px;
  align-items: baseline;
}
.recommendation-values small {
  white-space: nowrap;
  color: var(--ink-2);
  font-size: 11px;
}
.recommendation-values span {
  overflow-wrap: anywhere;
}
</style>
