<script setup lang="ts">
import { computed } from "vue";
import { label, time } from "../api";
import { outcomeLabel } from "../experience";
import type { Batch } from "../types";
import ResultsPanel from "./ResultsPanel.vue";

const props = defineProps<{ batch: Batch }>();
const emit = defineEmits<{
  back: [];
  detail: [jobId: string];
  system: [runId: string];
  refresh: [];
}>();
const page = defineModel<number>("page", { required: true });
const q = defineModel<string>("q", { required: true });
const status = defineModel<string>("status", { required: true });
const moduleFilter = defineModel<string>("moduleFilter", { required: true });
const idc = defineModel<string>("idc", { required: true });
const systemFilter = defineModel<string>("systemFilter", { required: true });
const finishedSystems = computed(
  () =>
    props.batch.runs.filter(
      (run) => !["queued", "running"].includes(run.status),
    ).length,
);
</script>

<template>
  <section class="batch-summary">
    <nav class="drill-breadcrumb" aria-label="层级导航">
      <button @click="emit('back')">系统任务</button><span>/</span
      ><b>批次汇总</b>
    </nav>
    <header class="task-heading">
      <div>
        <p class="eyebrow">BATCH SUMMARY · {{ batch.id.slice(0, 8) }}</p>
        <h1>
          批次汇总 · {{ outcomeLabel(batch.outcome) }}
          <span v-if="batch.mode === 'mock'" class="mock-badge">模拟任务</span>
          <span v-if="batch.runs.some((run) => run.source === 'sample')" class="mock-badge">含示例接口数据</span>
        </h1>
        <p>
          {{ time(batch.created) }} · 系统 {{ finishedSystems }}/{{
            batch.runs.length
          }}
        </p>
      </div>
      <button @click="emit('refresh')">刷新汇总</button>
    </header>
    <section class="stats-grid">
      <button
        :class="['stat', { chosen: status === 'success' }]"
        @click="status = status === 'success' ? '' : 'success'"
      >
        <span>评估成功</span><strong>{{ batch.counts.success }}</strong
        ><small>规格已返回</small>
      </button>
      <button
        :class="['stat', { chosen: status === 'collecting' }]"
        @click="status = status === 'collecting' ? '' : 'collecting'"
      >
        <span>等待采集</span><strong>{{ batch.counts.waiting }}</strong
        ><small>到时自动重试</small>
      </button>
      <button
        :class="['stat', { chosen: status === 'attention' }]"
        @click="status = status === 'attention' ? '' : 'attention'"
      >
        <span>需要关注</span><strong>{{ batch.counts.failed }}</strong
        ><small>失败、耗尽或结果不完整</small>
      </button>
      <div class="stat">
        <span>执行与跳过</span
        ><strong
          >{{ batch.counts.active
          }}<em>/ {{ batch.counts.skipped }}</em></strong
        ><small>排队或请求中 / 已跳过</small>
      </div>
    </section>
    <details
      class="system-progress"
      :open="
        status === 'attention' ||
        batch.runs.some((run) => run.status === 'profile_failed')
      "
    >
      <summary>
        系统执行明细
        <span>{{ batch.runs.length }} 个系统 · 点击进入系统层级</span>
      </summary>
      <article v-for="run in batch.runs" :key="run.id">
        <b>{{ run.system_id }}</b
        ><span>{{ run.system_name }}</span
        ><span :class="['status', run.status]">{{ label(run.status) }}</span
        ><small>{{ run.note }}</small
        ><span v-if="run.parent_id" class="mock-badge">补充评估</span
        ><button @click="emit('system', run.id)">查看系统 →</button>
      </article>
    </details>
    <ResultsPanel
      :batch="batch"
      v-model:page="page"
      v-model:q="q"
      v-model:status="status"
      v-model:module-filter="moduleFilter"
      v-model:idc="idc"
      v-model:system-filter="systemFilter"
      @detail="emit('detail', $event)"
    />
  </section>
</template>
