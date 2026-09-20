<script setup lang="ts">
import { computed } from "vue";
import type { Chart, Point } from "../types";
import { segments, windowPoints } from "../chart";
const props = defineProps<{
  chart: Chart;
  days: number;
  zoom: number;
  endDate: string;
  startDate: string;
  hoverDate: string | null;
}>();
const emit = defineEmits<{ hover: [date: string | null] }>();
const points = computed(() =>
  windowPoints(
    props.chart.points,
    props.days,
    props.zoom,
    props.endDate,
    props.startDate,
  ),
);
const hovered = computed(() =>
  props.hoverDate ? points.value.find((p) => p.date === props.hoverDate) : null,
);
const valid = computed(() => points.value.filter((p) => p.value !== null));
const max = computed(() => Math.max(...valid.value.map((p) => p.value!), 0));
const average = computed(() =>
  valid.value.length
    ? (
        valid.value.reduce((s, p) => s + p.value!, 0) / valid.value.length
      ).toFixed(2)
    : "—",
);
const end = computed(() => Date.parse(props.endDate));
const start = computed(() => {
  const base = props.days
    ? end.value - (props.days - 1) * 86400000
    : Date.parse(props.startDate);
  return end.value - ((end.value - base) * props.zoom) / 100;
});
const span = computed(() => Math.max(86400000, end.value - start.value));
const startLabel = computed(() =>
  Number.isFinite(start.value)
    ? new Date(start.value).toISOString().slice(0, 10)
    : "",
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
          >{{ chart.unit }} · 全部 {{ chart.valid_count }} 点 / 当前
          {{ valid.length }} 个有效点 · 截止
          {{ chart.last_date || "未知" }}</small
        >
      </div>
    </header>
    <div v-if="!valid.length" class="empty compact">没有可展示的有效数据</div>
    <template v-else>
      <div class="chart-stats">
        区间均值 <b>{{ average }}</b
        ><span
          >区间最大值 <b>{{ max.toFixed(2) }}</b></span
        ><span class="chart-hover" aria-live="polite">{{
          props.hoverDate
            ? `${props.hoverDate} · ${hovered?.value ?? "无数据"}`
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
          :r="hoverDate === p.date ? 5 : 3"
          tabindex="0"
          :aria-label="`${p.date}: ${p.value}`"
          @mouseenter="emit('hover', p.date)"
          @mouseleave="emit('hover', null)"
          @focus="emit('hover', p.date)"
          @blur="emit('hover', null)"
        >
          <title>{{ p.date }}：{{ p.value }}</title>
        </circle>
        <text x="55" y="199">{{ startLabel }}</text>
        <text x="755" y="199" text-anchor="end">{{ endDate }}</text>
      </svg>
    </template>
    <p v-if="chart.warnings.length" class="quality-note">
      {{ chart.warnings.join("；") }}
    </p>
  </section>
</template>
