<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { api, label, time } from "../api";
import type { Detail, RequestLog } from "../types";
import ClusterTrends from "./ClusterTrends.vue";
import { nextAction } from "../experience";
const props = defineProps<{ jobId: string; jobIds: string[] }>();
const emit = defineEmits<{
  close: [];
  open: [id: string];
  batch: [id: string];
}>();
const detail = ref<Detail | null>(null);
const logs = ref<RequestLog[]>([]);
const error = ref("");
const tab = ref("overview");
const full = ref(false);
const days = ref(30),
  zoom = ref(100);
const hasMore = ref(false);
const loadingLogs = ref(false);
let alive = true;
const row = computed(() => detail.value?.rows[0]);
const index = computed(() => props.jobIds.indexOf(props.jobId));
const previous = computed(() =>
  index.value > 0 ? props.jobIds[index.value - 1] : null,
);
const next = computed(() =>
  index.value >= 0 ? props.jobIds[index.value + 1] : null,
);
const retrying = ref(false);
async function reassess() {
  if (!row.value || !detail.value || retrying.value) return;
  retrying.value = true;
  try {
    const result = await api<{ id: string }>("/batches", {
      method: "POST",
      body: JSON.stringify({
        system_ids: [row.value.system_id],
        mode: row.value.mode,
        options: detail.value.options,
      }),
    });
    emit("batch", result.id);
  } catch (e) {
    error.value = String(e);
  } finally {
    retrying.value = false;
  }
}
async function retryCurrent() {
  if (!row.value || retrying.value) return;
  retrying.value = true;
  try {
    const result = await api<{ id: string }>(
      `/runs/${row.value.run_id}/retry`,
      { method: "POST" },
    );
    emit("batch", result.id);
  } catch (e) {
    error.value = String(e);
  } finally {
    retrying.value = false;
  }
}

async function loadLogs(reset = false) {
  const id = props.jobId;
  if (loadingLogs.value) return;
  loadingLogs.value = true;
  try {
    const result = await api<RequestLog[]>(
      `/jobs/${props.jobId}/logs?offset=${reset ? 0 : logs.value.length}`,
    );
    if (!alive || id !== props.jobId) return;
    logs.value = reset ? result : [...logs.value, ...result];
    hasMore.value = result.length === 50;
  } catch (e) {
    if (alive && id === props.jobId) error.value = String(e);
  } finally {
    loadingLogs.value = false;
  }
}
async function refresh() {
  const id = props.jobId;
  try {
    const result = await api<Detail>(`/jobs/${props.jobId}`);
    if (!alive || id !== props.jobId) return;
    detail.value = result;
    error.value = "";
    if (tab.value === "logs") await loadLogs(true);
  } catch (e) {
    if (alive && id === props.jobId) error.value = String(e);
  }
}
watch(
  () => props.jobId,
  () => {
    detail.value = null;
    logs.value = [];
    hasMore.value = false;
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
          <button
            :disabled="!previous"
            @click="previous && emit('open', previous)"
          >
            上一集群</button
          ><button :disabled="!next" @click="next && emit('open', next)">
            下一集群
          </button>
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
          <section v-if="nextAction(row)" class="action-box">
            <p>{{ nextAction(row) }}</p>
            <button
              v-if="row.requests === 0 && detail.kind === 'capacity'"
              :disabled="retrying"
              @click="reassess"
            >
              重新完整评估该系统
            </button>
            <button
              v-if="
                ['failed', 'exhausted', 'incomplete'].includes(row.status) &&
                row.requests > 0
              "
              :disabled="retrying"
              @click="retryCurrent"
            >
              重试该系统未完成项</button
            ><small
              v-if="
                row.requests > 0 &&
                ['failed', 'exhausted', 'incomplete'].includes(row.status)
              "
              >将创建补充评估，并重试该系统全部未完成集群；已成功项沿用原结果。</small
            ><button
              v-if="row.status === 'failed' || row.status === 'incomplete'"
              @click="tab = 'logs'"
            >
              查看请求记录
            </button>
          </section>
          <h3>当前与推荐规格</h3>
          <table class="spec-comparison">
            <thead>
              <tr>
                <th>资源</th>
                <th>当前机器规格分布</th>
                <th>接口推荐规格</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>CPU / 内存</td>
                <td>
                  <p v-for="item in detail.rows" :key="item.idc">
                    {{ item.idc }}：<span
                      v-for="(count, spec) in item.specs"
                      :key="spec"
                      >{{ spec }} × {{ count }}；</span
                    >
                  </p>
                </td>
                <td>
                  {{ row.recommendation.CPU || "—" }} /
                  {{ row.recommendation.内存 || "—" }}
                </td>
              </tr>
              <tr>
                <td>磁盘总容量</td>
                <td>接口未提供</td>
                <td>{{ row.recommendation.磁盘 || "—" }}</td>
              </tr>
            </tbody>
          </table>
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
          <ClusterTrends
            :charts="detail.charts"
            v-model:days="days"
            v-model:zoom="zoom"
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
