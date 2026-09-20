<script setup lang="ts">
import { computed, ref } from "vue";
import type { Chart } from "../types";
import TrendChart from "./TrendChart.vue";
const props = defineProps<{ charts: Chart[] }>();
const days = defineModel<number>("days", { default: 30 });
const zoom = defineModel<number>("zoom", { default: 100 });
const hoverDate = ref<string | null>(null);
const startDate = computed(
  () =>
    props.charts.flatMap((c) => c.points.map((p) => p.date)).sort()[0] || "",
);
const endDate = computed(
  () =>
    props.charts
      .flatMap((c) => c.points.map((p) => p.date))
      .sort()
      .at(-1) || "",
);
</script>
<template>
  <div class="trend-toolbar">
    <label
      >统一时间范围
      <select v-model.number="days" aria-label="统一图表时间范围">
        <option :value="7">近 7 天</option>
        <option :value="30">近 30 天</option>
        <option :value="0">全部数据</option>
      </select></label
    ><label
      >时间缩放
      <input
        v-model.number="zoom"
        type="range"
        min="10"
        max="100"
        aria-label="统一时间缩放"
      />{{ zoom }}%</label
    >
  </div>
  <TrendChart
    v-for="chart in charts"
    :key="chart.key"
    :chart="chart"
    :days="days"
    :zoom="zoom"
    :end-date="endDate"
    :start-date="startDate"
    :hover-date="hoverDate"
    @hover="hoverDate = $event"
  />
</template>
