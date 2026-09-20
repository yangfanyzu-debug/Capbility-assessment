<script setup lang="ts">
import { computed, ref } from "vue";
import type { Chart, Point } from "../types";
import { rangePoints, segments } from "../chart";
const props = defineProps<{ chart: Chart }>();
const days = ref(30);
const zoom = ref(100);
const hovered = ref<Point | null>(null);
const points = computed(() => {
  const available = rangePoints(props.chart.points, days.value);
  return available.slice(
    -Math.max(2, Math.ceil((available.length * zoom.value) / 100)),
  );
});
const valid = computed(() => points.value.filter((p) => p.value !== null));
const max = computed(() => Math.max(...valid.value.map((p) => p.value!), 0));
const average = computed(() =>
  valid.value.length
    ? (
        valid.value.reduce((s, p) => s + p.value!, 0) / valid.value.length
      ).toFixed(2)
    : "—",
);
const start = computed(() => Date.parse(points.value[0]?.date || "2000-01-01"));
const span = computed(() =>
  Math.max(
    86400000,
    Date.parse(points.value.at(-1)?.date || "2000-01-01") - start.value,
  ),
);
const x = (p: Point) =>
  55 + ((Date.parse(p.date) - start.value) / span.value) * 700;
const y = (p: Point) =>
  170 - ((p.value || 0) / Math.max(max.value, 0.01)) * 140;
const paths = computed(() =>
  segments(points.value).map((group) =>
    group.map((p, i) => `${i ? "L" : "M"} ${x(p)} ${y(p)}`).join(" "),
  ),
);
</script>
<template>
  <section class="chart-card">
    <header class="chart-heading">
      <div>
        <h3>{{ chart.label }}</h3>
        <small
          >{{ chart.unit }} · {{ chart.valid_count }} 个有效点 · 截止
          {{ chart.last_date || "未知" }}</small
        >
      </div>
      <select v-model.number="days" aria-label="图表时间范围">
        <option :value="7">近 7 天</option>
        <option :value="30">近 30 天</option>
        <option :value="0">全部数据</option>
      </select>
    </header>
    <div v-if="!valid.length" class="empty compact">没有可展示的有效数据</div>
    <template v-else>
      <div class="chart-stats">
        区间均值 <b>{{ average }}</b
        ><span
          >区间最大值 <b>{{ max.toFixed(2) }}</b></span
        ><span class="chart-hover" aria-live="polite">{{
          hovered
            ? `${hovered.date} · ${hovered.value}`
            : "悬停或聚焦数据点查看数值"
        }}</span>
      </div>
      <svg
        viewBox="0 0 800 210"
        role="img"
        :aria-label="chart.label + '历史趋势'"
      >
        <g v-for="n in 4" :key="n">
          <line
            x1="55"
            x2="755"
            :y1="170 - ((n - 1) * 140) / 3"
            :y2="170 - ((n - 1) * 140) / 3"
            class="grid-line"
          />
          <text x="45" :y="174 - ((n - 1) * 140) / 3" text-anchor="end">
            {{ ((max * (n - 1)) / 3).toFixed(2) }}
          </text>
        </g>
        <path
          v-for="(path, index) in paths"
          :key="index"
          :d="path"
          class="trend-path"
        />
        <circle
          v-for="p in valid"
          :key="p.date"
          :cx="x(p)"
          :cy="y(p)"
          r="3"
          tabindex="0"
          :aria-label="`${p.date}: ${p.value}`"
          @mouseenter="hovered = p"
          @mouseleave="hovered = null"
          @focus="hovered = p"
          @blur="hovered = null"
        >
          <title>{{ p.date }}：{{ p.value }}</title>
        </circle>
        <text x="55" y="199">{{ points[0]?.date }}</text>
        <text x="755" y="199" text-anchor="end">{{ points.at(-1)?.date }}</text>
      </svg>
      <label class="zoom-control"
        >时间缩放
        <input
          v-model.number="zoom"
          type="range"
          min="10"
          max="100"
          aria-label="缩放最近数据范围"
        /><span>{{ zoom }}%</span></label
      >
    </template>
    <p v-if="chart.warnings.length" class="quality-note">
      {{ chart.warnings.join("；") }}
    </p>
  </section>
</template>
