<script setup lang="ts">
import { label, time } from "../api";
import type { SystemTask } from "../types";
defineProps<{ tasks: SystemTask[]; total: number; loading: boolean }>();
const emit = defineEmits<{ open: [id: string]; refresh: []; create: [] }>();
const q = defineModel<string>("q", { required: true });
const status = defineModel<string>("status", { required: true });
const page = defineModel<number>("page", { required: true });
const filters = [
  { value: "", label: "全部任务" },
  { value: "active", label: "执行中" },
  { value: "attention", label: "需要关注" },
  { value: "completed", label: "已完成" },
  { value: "empty", label: "无可评估数据" },
];
function clearFilters() {
  q.value = "";
  status.value = "";
}
</script>

<template>
  <section class="task-center" aria-labelledby="task-center-title">
    <header class="task-toolbar">
      <div class="task-section-title">
        <h1 id="task-center-title">系统任务</h1>
        <span class="task-total"
          >{{ total }} 项{{ q || status ? "匹配" : "" }}</span
        >
      </div>
      <div class="task-toolbar-actions">
        <span class="refresh-hint"><i aria-hidden="true"></i>每 3 秒更新</span>
        <button
          :disabled="loading"
          @click="emit('refresh')"
          aria-label="刷新任务"
        >
          {{ loading ? "更新中…" : "刷新" }}
        </button>
      </div>
    </header>
    <div class="task-controls">
      <div class="task-status-tabs" role="group" aria-label="筛选任务状态">
        <button
          v-for="filter in filters"
          :key="filter.value"
          :class="{ selected: status === filter.value }"
          :aria-pressed="status === filter.value"
          @click="status = filter.value"
        >
          {{ filter.label }}
        </button>
      </div>
      <div class="task-search">
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="m13 13 4 4" />
        </svg>
        <input
          v-model="q"
          aria-label="搜索系统任务"
          placeholder="搜索系统名称或 ID"
        />
        <button
          v-if="q"
          class="text-button"
          aria-label="清空搜索"
          @click="q = ''"
        >
          ×
        </button>
      </div>
    </div>
    <div v-if="q || status" class="task-filter-summary">
      <span
        >当前筛选：{{ filters.find((item) => item.value === status)?.label
        }}<template v-if="q"> · “{{ q }}”</template></span
      >
      <button class="text-button" @click="clearFilters">清除筛选</button>
    </div>
    <div class="task-table" :aria-busy="loading">
      <div class="task-columns" aria-hidden="true">
        <span>系统 / 创建时间</span><span>当前阶段</span><span>集群进度</span
        ><span>集群结果</span><span>状态 / 更新时间</span>
      </div>
      <div v-if="tasks.length" class="task-list">
        <button
          v-for="task in tasks"
          :key="task.id"
          class="system-task"
          :aria-label="`查看${task.system_name}评估详情`"
          @click="emit('open', task.id)"
        >
          <span class="task-identity">
            <span class="system-mark">{{ task.system_id.slice(0, 2) }}</span>
            <span
              ><b>{{ task.system_name }}</b
              ><small v-if="task.source === 'sample'" class="task-sample"
                >示例</small
              ><small
                >{{ task.system_id }} · {{ time(task.created) }}</small
              ></span
            >
          </span>
          <span class="task-stage"
            ><small>当前阶段</small><b>{{ task.stage.label }}</b></span
          >
          <span class="task-progress">
            <span
              ><b v-if="task.progress.known"
                >{{ task.progress.completed }}/{{ task.progress.total }}</b
              ><b v-else>等待画像</b
              ><small>{{
                task.progress.known
                  ? `${task.progress.percent}%`
                  : "进度将在拓扑解析后计算"
              }}</small></span
            >
            <progress
              v-if="task.progress.known"
              :value="task.progress.completed"
              :max="task.progress.total"
            />
          </span>
          <span class="task-counts"
            ><span
              >成功 <b>{{ task.counts.success }}</b></span
            ><span
              >异常
              <b>{{
                task.counts.failed +
                task.counts.incomplete +
                task.counts.exhausted
              }}</b></span
            ><span
              >采集中
              <b>{{
                task.counts.collecting +
                task.counts.running +
                task.counts.retry_wait +
                task.counts.queued
              }}</b></span
            ></span
          >
          <span class="task-tail"
            ><span :class="['status', task.status]">{{
              label(task.status)
            }}</span
            ><small>{{ time(task.updated) }}</small
            ><b aria-hidden="true">→</b></span
          >
        </button>
      </div>
      <div v-else class="empty task-empty" role="status">
        <b>{{ loading ? "正在加载系统任务…" : "没有匹配的系统任务" }}</b>
        <span v-if="!loading">{{
          q || status
            ? "试试其他关键词，或清除当前筛选。"
            : "选择需要评估的系统，任务会在后台持续执行。"
        }}</span>
        <button
          v-if="!loading"
          :class="{ primary: !q && !status }"
          @click="q || status ? clearFilters() : emit('create')"
        >
          {{ q || status ? "清除筛选" : "发起新评估" }}
        </button>
      </div>
    </div>
    <footer v-if="total > 20" class="pagination">
      <button :disabled="page <= 1" @click="page--">上一页</button>
      <span>{{ page }} / {{ Math.ceil(total / 20) }}</span>
      <button :disabled="page * 20 >= total" @click="page++">下一页</button>
    </footer>
  </section>
</template>
