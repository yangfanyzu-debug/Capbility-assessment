<script setup lang="ts">
import RecommendationValues from "./RecommendationValues.vue";
import { computed } from "vue";
import type { Batch } from "../types";
import { specificWarnings, nextAction } from "../experience";
import { label, time } from "../api";
const props = defineProps<{ batch: Batch }>();
const emit = defineEmits<{ detail: [id: string] }>();
const page = defineModel<number>("page", { required: true });
const q = defineModel<string>("q", { required: true });
const status = defineModel<string>("status", { required: true });
const moduleFilter = defineModel<string>("moduleFilter", { required: true });
const idc = defineModel<string>("idc", { required: true });
const systemFilter = defineModel<string>("systemFilter", { required: true });
const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.batch.total / 15)),
);
const apiBase = `${import.meta.env.BASE_URL}api`;
const exportUrl = computed(
  () =>
    `${apiBase}/batches/${props.batch.id}/export?${new URLSearchParams({ q: q.value, status: status.value, module: moduleFilter.value, idc: idc.value, system_id: systemFilter.value })}`,
);
</script>
<template>
  <section class="results-panel">
    <header class="section-heading">
      <div>
        <h2>
          集群评估结果 <span class="count-chip">{{ batch.total }} 行</span>
        </h2>
        <p>
          点击集群逐条查看推荐规格与历史趋势；多条结果共用集群机器数量，不累加。
        </p>
      </div>
      <div class="button-row">
        <a :href="exportUrl" class="button"
          >导出当前筛选 · {{ batch.total }} 条</a
        ><a
          :href="`${apiBase}/batches/${batch.id}/export?kind=systems`"
          class="button"
          >导出系统状态</a
        >
      </div>
    </header>
    <p class="shared-quality">
      共同口径说明：CPU、内存使用率尺度和聚合口径待确认；推荐规格保留接口原值。行内仅提示该集群独有的数据问题。
    </p>
    <div class="filter-bar">
      <input
        v-model="q"
        placeholder="搜索集群或系统"
        aria-label="搜索结果"
      /><select v-model="systemFilter" aria-label="筛选系统">
        <option value="">全部系统</option>
        <option v-for="run in batch.runs" :key="run.id" :value="run.system_id">
          {{ run.system_id }}
        </option></select
      ><select v-model="idc" aria-label="筛选机房">
        <option value="">全部机房</option>
        <option v-for="v in batch.filters.idcs" :key="v">
          {{ v }}
        </option></select
      ><select v-model="moduleFilter" aria-label="筛选组件">
        <option value="">全部组件</option>
        <option v-for="v in batch.filters.modules" :key="v">
          {{ v }}
        </option></select
      ><select v-model="status" aria-label="筛选状态">
        <option value="">全部状态</option>
        <option
          v-for="v in [
            'attention',
            'queued',
            'running',
            'collecting',
            'retry_wait',
            'success',
            'incomplete',
            'failed',
            'exhausted',
            'skipped',
          ]"
          :key="v"
          :value="v"
        >
          {{ label(v) }}
        </option>
      </select>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>系统</th>
            <th>机房 / 组件</th>
            <th>集群名</th>
            <th class="numeric">数量</th>
            <th>推荐 CPU</th>
            <th>推荐内存</th>
            <th>推荐磁盘</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in batch.rows" :key="row.job_id + row.idc">
            <td>
              <b>{{ row.system_id }}</b
              ><small :title="row.system_name" class="system-name">{{
                row.system_name
              }}</small>
            </td>
            <td>
              <b>{{ row.idc }}</b
              ><small>{{ row.module }}</small>
            </td>
            <td>
              <button class="cluster-link" @click="emit('detail', row.job_id)">
                {{ row.cluster }}</button
              ><small v-if="row.origin_job_id">含历史关联 · 查看来源</small>
            </td>
            <td class="numeric">
              {{ row.count
              }}<span
                v-if="row.warnings.some((w) => w.includes('数量'))"
                title="数量待核实"
                >*</span
              >
            </td>
            <td class="mono">
              <RecommendationValues
                :assessments="row.assessments"
                :recommendation="row.recommendation"
                resource="CPU"
              />
            </td>
            <td class="mono">
              <RecommendationValues
                :assessments="row.assessments"
                :recommendation="row.recommendation"
                resource="内存"
              />
            </td>
            <td class="mono">
              <RecommendationValues
                :assessments="row.assessments"
                :recommendation="row.recommendation"
                resource="磁盘"
              />
            </td>
            <td>
              <button
                class="status-button"
                :aria-label="`${row.cluster}：${label(row.status)}，查看详情`"
                @click="emit('detail', row.job_id)"
              >
                <span :class="['status', row.status]">{{
                  label(row.status)
                }}</span></button
              ><small v-if="row.next_at"
                >第 {{ row.collection_round }} 轮 ·
                {{ time(row.next_at) }}</small
              ><small
                v-else-if="specificWarnings(row.warnings).length"
                class="quality-indicator"
                >{{ specificWarnings(row.warnings).length }} 项质量提示</small
              ><small v-else-if="row.note" :title="row.note">{{
                row.note
              }}</small>
              <small v-if="nextAction(row)" class="action-hint">{{
                nextAction(row)
              }}</small>
              <button
                v-if="
                  ['failed', 'incomplete', 'exhausted'].includes(row.status)
                "
                class="text-button"
                @click="emit('detail', row.job_id)"
              >
                查看原因与处理
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="!batch.rows.length" class="empty">
        <b>{{ batch.active ? "正在发现或评估集群" : "暂无匹配结果" }}</b
        ><span>画像失败请展开系统执行明细，或调整筛选条件。</span>
      </div>
    </div>
    <footer class="pagination">
      <span>结果按快照保存 · CPU、内存指标口径待确认</span>
      <div class="button-row">
        <button :disabled="page <= 1" @click="page--">上一页</button
        ><span>{{ page }} / {{ totalPages }}</span
        ><button :disabled="page >= totalPages" @click="page++">下一页</button>
      </div>
    </footer>
  </section>
</template>
