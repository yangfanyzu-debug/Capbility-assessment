<script setup lang="ts">
import { label, time } from "../api";
import type { SystemTask } from "../types";
defineProps<{ tasks: SystemTask[]; total: number; loading: boolean }>();
const emit = defineEmits<{ open: [id: string]; refresh: [] }>();
const q = defineModel<string>("q", { required: true });
const status = defineModel<string>("status", { required: true });
const page = defineModel<number>("page", { required: true });
</script>

<template>
  <section class="task-center" aria-labelledby="task-center-title">
    <header class="workspace-heading">
      <div>
        <p class="eyebrow">SYSTEM ASSESSMENTS</p>
        <h1 id="task-center-title">系统评估任务</h1>
        <p>每个系统是一项独立任务，进入后按组件和集群查看执行进度。</p>
      </div>
      <button :disabled="loading" @click="emit('refresh')">
        {{ loading ? "刷新中…" : "刷新任务" }}
      </button>
    </header>
    <div class="task-filters">
      <input
        v-model="q"
        aria-label="搜索系统任务"
        placeholder="搜索系统名称或 ID"
      />
      <select v-model="status" aria-label="筛选任务状态">
        <option value="">全部状态</option>
        <option value="active">执行中</option>
        <option value="completed">已完成</option>
        <option value="attention">需要关注</option>
        <option value="empty">无可评估数据</option>
      </select>
      <span>{{ total }} 项系统任务</span>
    </div>
    <div v-if="tasks.length" class="task-list">
      <button
        v-for="task in tasks"
        :key="task.id"
        class="system-task"
        @click="emit('open', task.id)"
      >
        <span class="task-identity">
          <span class="system-mark">{{ task.system_id.slice(0, 2) }}</span>
          <span
            ><b>{{ task.system_name }}</b
            ><small v-if="task.source === 'sample'">示例接口数据</small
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
          ><span :class="['status', task.status]">{{ label(task.status) }}</span
          ><small>{{ time(task.updated) }}</small
          ><b aria-hidden="true">→</b></span
        >
      </button>
    </div>
    <div v-else class="empty task-empty">
      <b>{{ loading ? "正在加载系统任务…" : "没有匹配的系统任务" }}</b>
      <span v-if="!loading">可以调整筛选，或发起一次新的系统评估。</span>
    </div>
    <footer v-if="total > 20" class="pagination">
      <button :disabled="page <= 1" @click="page--">上一页</button>
      <span>{{ page }} / {{ Math.ceil(total / 20) }}</span>
      <button :disabled="page * 20 >= total" @click="page++">下一页</button>
    </footer>
  </section>
</template>
