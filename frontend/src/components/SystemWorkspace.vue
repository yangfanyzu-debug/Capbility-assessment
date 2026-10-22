<script setup lang="ts">
import { computed, ref, watch } from "vue";
import RecommendationValues from "./RecommendationValues.vue";
import { label, time } from "../api";
import { preferredModule } from "../experience";
import type { ComponentTask, SystemTaskDetail } from "../types";
const props = defineProps<{ task: SystemTaskDetail }>();
const emit = defineEmits<{
  back: [];
  cluster: [jobId: string];
  retry: [runId: string];
}>();
const selectedModule = ref("");
const visibleComponents = computed(() =>
  props.task.components.filter((item) => !item.skipped),
);
const skippedComponents = computed(() =>
  props.task.components.filter((item) => item.skipped),
);
const current = computed<ComponentTask | undefined>(() =>
  props.task.components.find((item) => item.module === selectedModule.value),
);
watch(
  () => [
    props.task.id,
    props.task.components
      .map((item) => `${item.module}:${item.skipped}`)
      .join("|"),
  ],
  () => {
    selectedModule.value = preferredModule(
      selectedModule.value,
      props.task.components,
    );
  },
  { immediate: true },
);
const stages = ["创建任务", "获取画像", "解析拓扑", "评估集群", "任务结束"];
</script>

<template>
  <section class="system-workspace">
    <nav class="drill-breadcrumb" aria-label="层级导航">
      <button @click="emit('back')">系统任务</button><span>/</span
      ><b>{{ task.system_id }}</b
      ><template v-if="current"
        ><span>/</span><b>{{ current.module }}</b></template
      >
    </nav>
    <header class="system-heading">
      <div class="system-title">
        <span class="system-mark large">{{ task.system_id.slice(0, 2) }}</span>
        <div>
          <p class="system-run-id">评估编号 {{ task.id.slice(0, 8) }}</p>
          <h1>{{ task.system_name }}</h1>
          <p>
            {{ task.system_id }} · 创建于 {{ time(task.created) }}
            <span v-if="task.parent_id" class="mock-badge">补充评估</span>
            <span v-if="task.source === 'sample'" class="mock-badge"
              >示例接口数据</span
            >
          </p>
        </div>
      </div>
      <div class="system-actions">
        <span :class="['status', task.status]">{{ label(task.status) }}</span
        ><button
          v-if="task.profile_job_id"
          @click="emit('cluster', task.profile_job_id)"
        >
          画像请求</button
        ><button
          v-if="['partial', 'profile_failed'].includes(task.status)"
          class="primary"
          @click="emit('retry', task.id)"
        >
          {{ task.status === "profile_failed" ? "重试画像" : "重试未完成项" }}
        </button>
      </div>
    </header>
    <section class="stage-track" aria-label="系统评估阶段">
      <div
        v-for="(stage, index) in stages"
        :key="stage"
        :class="{
          done: index < task.stage.index,
          current: index === task.stage.index,
        }"
      >
        <span>{{ index + 1 }}</span
        ><b>{{ stage }}</b>
      </div>
    </section>
    <section class="system-overview">
      <div class="overall-progress">
        <p>系统总体进度</p>
        <strong v-if="task.progress.known"
          >{{ task.progress.percent }}<small>%</small></strong
        ><strong v-else>—</strong
        ><progress
          v-if="task.progress.known"
          :value="task.progress.completed"
          :max="task.progress.total"
        /><span>{{
          task.progress.known
            ? `${task.progress.completed} / ${task.progress.total} 个集群已结束`
            : task.stage.label
        }}</span>
      </div>
      <div>
        <p>成功集群</p>
        <strong>{{ task.counts.success }}</strong
        ><span>已取得完整推荐规格</span>
      </div>
      <div>
        <p>需要关注</p>
        <strong>{{
          task.counts.failed + task.counts.incomplete + task.counts.exhausted
        }}</strong
        ><span>失败、耗尽或结果不完整</span>
      </div>
      <div>
        <p>已跳过</p>
        <strong>{{ task.counts.skipped }}</strong
        ><span>不进入评估进度</span>
      </div>
    </section>
    <p v-if="task.note" class="notice">{{ task.note }}</p>
    <div class="hierarchy-layout">
      <aside class="component-nav">
        <header>
          <h2>评估组件</h2>
          <span>{{ visibleComponents.length }} 个参与评估</span>
        </header>
        <button
          v-for="item in visibleComponents"
          :key="item.module"
          :class="{ active: selectedModule === item.module }"
          @click="selectedModule = item.module"
        >
          <span
            ><b>{{ item.module }}</b
            ><small>{{ label(item.status) }}</small></span
          ><span class="component-numbers"
            >{{ item.progress.completed }}/{{ item.progress.total }}</span
          ><progress
            :value="item.progress.completed"
            :max="Math.max(item.progress.total, 1)"
          />
        </button>
        <details v-if="skippedComponents.length" class="skipped-components">
          <summary>已跳过组件 · {{ skippedComponents.length }}</summary>
          <button
            v-for="item in skippedComponents"
            :key="item.module"
            :class="{ active: selectedModule === item.module }"
            @click="selectedModule = item.module"
          >
            <span
              ><b>{{ item.module }}</b
              ><small>按规则跳过</small></span
            ><span>{{ item.clusters.length }}</span>
          </button>
        </details>
      </aside>
      <section v-if="current" class="cluster-workspace">
        <header class="cluster-heading">
          <div>
            <p class="eyebrow">{{ task.system_id }} / {{ current.module }}</p>
            <h2>{{ current.module }} 集群</h2>
            <p>
              {{ current.progress.completed }} /
              {{ current.progress.total }} 个应评估集群已结束
            </p>
          </div>
          <div>
            <span :class="['status', current.status]">{{
              label(current.status)
            }}</span
            ><strong>{{ current.progress.percent }}%</strong>
          </div>
        </header>
        <div class="cluster-table-wrap">
          <table>
            <thead>
              <tr>
                <th>集群</th>
                <th>机房</th>
                <th class="numeric">机器</th>
                <th>当前规格</th>
                <th>推荐规格</th>
                <th>进度 / 状态</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="cluster in current.clusters"
                :key="cluster.job_id"
                :class="{ skipped: cluster.status === 'skipped' }"
              >
                <td>
                  <button
                    class="cluster-link"
                    @click="emit('cluster', cluster.job_id)"
                  >
                    {{ cluster.cluster }}</button
                  ><small>{{ cluster.note }}</small>
                </td>
                <td>{{ cluster.idcs.join(" / ") || "—" }}</td>
                <td class="numeric">{{ cluster.machine_count }}</td>
                <td>
                  <span
                    v-for="row in cluster.rows"
                    :key="row.idc"
                    class="spec-line"
                    >{{ row.idc }}：{{
                      Object.entries(row.specs)
                        .map(([spec, count]) => `${spec} × ${count}`)
                        .join("；") || "—"
                    }}</span
                  >
                </td>
                <td>
                  <RecommendationValues
                    :assessments="cluster.assessments"
                    :recommendation="cluster.recommendation"
                  />
                </td>
                <td>
                  <button
                    class="status-button"
                    @click="emit('cluster', cluster.job_id)"
                  >
                    <span :class="['status', cluster.status]">{{
                      label(cluster.status)
                    }}</span></button
                  ><small v-if="cluster.requests"
                    >第 {{ cluster.collection_round + 1 }} 轮 ·
                    {{ cluster.requests }} 次请求</small
                  ><small v-if="cluster.next_at"
                    >下次 {{ time(cluster.next_at) }}</small
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section v-else class="cluster-workspace empty">
        <b>等待系统画像返回组件拓扑</b
        ><span>画像成功后会在这里按组件展示集群进度。</span>
      </section>
    </div>
  </section>
</template>
