<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { api, label, time } from "../api";
import type { Detail, RequestLog } from "../types";
import TrendChart from "./TrendChart.vue";
const props = defineProps<{ jobId: string }>();
const emit = defineEmits<{ close: []; open: [id: string] }>();
const detail = ref<Detail | null>(null);
const logs = ref<RequestLog[]>([]);
const error = ref("");
const tab = ref("overview");
const full = ref(false);
const hasMore = ref(false);
const loadingLogs = ref(false);
let alive = true;
const row = computed(() => detail.value?.rows[0]);
async function loadLogs(reset = false) {
  if (loadingLogs.value) return;
  loadingLogs.value = true;
  try {
    const result = await api<RequestLog[]>(
      `/jobs/${props.jobId}/logs?offset=${reset ? 0 : logs.value.length}`,
    );
    if (!alive) return;
    logs.value = reset ? result : [...logs.value, ...result];
    hasMore.value = result.length === 50;
  } catch (e) {
    error.value = String(e);
  } finally {
    loadingLogs.value = false;
  }
}
async function refresh() {
  try {
    const result = await api<Detail>(`/jobs/${props.jobId}`);
    if (!alive) return;
    detail.value = result;
    error.value = "";
    if (tab.value === "logs") await loadLogs(true);
  } catch (e) {
    error.value = String(e);
  }
}
watch(
  () => props.jobId,
  () => {
    detail.value = null;
    logs.value = [];
    void refresh();
  },
  { immediate: true },
);
watch(tab, () => {
  if (tab.value === "logs") void loadLogs(true);
});
const timer = window.setInterval(refresh, 4000);
onBeforeUnmount(() => {
  alive = false;
  window.clearInterval(timer);
});
</script>
<template>
  <div class="overlay" @click.self="emit('close')" @keydown.esc="emit('close')">
    <section
      class="drawer"
      :class="{ full }"
      v-focus-trap
      role="dialog"
      aria-modal="true"
      aria-label="集群评估详情"
      tabindex="-1"
    >
      <header class="drawer-header">
        <div>
          <span class="eyebrow">CLUSTER INSIGHT</span>
          <h2>
            {{
              detail?.kind === "profile"
                ? "系统画像请求记录"
                : row?.cluster || "正在加载…"
            }}
          </h2>
          <p>
            {{ row?.system_name }} · {{ row?.system_id }}
            <span v-if="row?.mode === 'mock'" class="mock-badge">模拟数据</span>
          </p>
        </div>
        <div class="button-row">
          <button @click="full = !full">{{ full ? "还原" : "全屏" }}</button
          ><button aria-label="关闭详情" @click="emit('close')">关闭 ×</button>
        </div>
      </header>
      <div v-if="error" class="error" role="alert">{{ error }}</div>
      <nav class="tabs" aria-label="详情页签">
        <button
          v-for="item in [
            ['overview', '评估概览'],
            ['trends', '历史趋势'],
            ['logs', '请求记录'],
          ]"
          :key="item[0]"
          :class="{ active: tab === item[0] }"
          @click="tab = item[0]!"
        >
          {{ item[1] }}
        </button>
      </nav>
      <div v-if="detail && row" class="drawer-body">
        <template v-if="tab === 'overview'">
          <div class="detail-summary">
            <span :class="['status', row.status]">{{ label(row.status) }}</span
            ><span>{{ row.module || "系统画像" }}</span
            ><span>评估时间 {{ time(row.evaluated_at) }}</span>
          </div>
          <p v-if="row.note" class="notice">{{ row.note }}</p>
          <section class="spec-grid">
            <article v-for="key in ['CPU', '内存', '磁盘']" :key="key">
              <small>推荐{{ key }}</small
              ><strong>{{ row.recommendation[key] || "—" }}</strong
              ><span>接口原始推荐值</span>
            </article>
          </section>
          <p class="muted">
            推荐规格的单机/集群范围待确认，暂不计算节省比例或容量余量。
          </p>
          <h3>当前机器规格</h3>
          <div v-for="item in detail.rows" :key="item.idc" class="node-group">
            <b>{{ item.idc }}</b
            ><span>{{ item.count }} 台已识别机器</span
            ><span v-for="(count, spec) in item.specs" :key="spec"
              >{{ spec }} × {{ count }}</span
            >
          </div>
          <p class="muted">
            当前磁盘总容量：接口未提供。机器身份不完整时数量需复核。
          </p>
          <dl class="facts">
            <dt>参照集群</dt>
            <dd>{{ detail.reference || "未提供" }}</dd>
            <dt>同城集群</dt>
            <dd>{{ detail.peers.join("、") || "未提供" }}</dd>
            <dt>历史曲线归属</dt>
            <dd>当前请求集群：{{ row.cluster }}</dd>
            <dt>采集重试</dt>
            <dd>
              已进入第 {{ row.collection_round }} /
              {{ detail.options.collection_retries }} 轮重试 · 本执行实际请求
              {{ row.requests }} 次
            </dd>
            <dt>下次请求</dt>
            <dd>{{ time(row.next_at) }}</dd>
            <dt>来源</dt>
            <dd>
              {{ row.job_id
              }}<template v-if="row.origin_job_id"
                ><br />关联历史执行：{{ row.origin_job_id }}
                <button
                  class="text-button"
                  @click="emit('open', row.origin_job_id)"
                >
                  查看来源记录
                </button></template
              >
            </dd>
          </dl>
          <section v-if="row.warnings.length" class="quality-box">
            <h3>数据质量提示</h3>
            <ul>
              <li v-for="warning in row.warnings" :key="warning">
                {{ warning }}
              </li>
            </ul>
          </section>
        </template>
        <template v-if="tab === 'trends'"
          ><p class="notice">
            曲线属于
            {{
              row.cluster
            }}。CPU、内存口径待确认；磁盘按已用空间每日峰值（GB）解释，不据此自动判断推荐规格是否充足。
          </p>
          <TrendChart
            v-for="chart in detail.charts"
            :key="chart.key"
            :chart="chart"
          />
          <div v-if="!detail.charts.length" class="empty">
            尚未取得历史数据
          </div></template
        >
        <template v-if="tab === 'logs'"
          ><div class="section-heading">
            <h3>请求时间线</h3>
            <button @click="loadLogs(true)">刷新记录</button>
          </div>
          <article v-for="log in logs" :key="log.id" class="log-item">
            <header>
              <span :class="['status', log.outcome]">{{
                label(log.outcome)
              }}</span
              ><b>第 {{ log.attempt }} 次请求</b
              ><small
                >采集轮次 {{ log.collection_round }} · HTTP
                {{ log.http_status || "—" }}</small
              >
            </header>
            <p>
              {{ log.message || (log.finished ? "请求已完成" : "等待响应") }}
            </p>
            <small
              >{{ time(log.started) }} ·
              {{
                log.finished
                  ? (log.finished - log.started).toFixed(2) + " 秒"
                  : "执行中"
              }}</small
            >
          </article>
          <p v-if="!logs.length" class="empty compact">
            暂无本执行请求记录；沿用结果可通过历史来源追溯。
          </p>
          <button v-if="hasMore" :disabled="loadingLogs" @click="loadLogs()">
            加载更多
          </button></template
        >
      </div>
    </section>
  </div>
</template>
