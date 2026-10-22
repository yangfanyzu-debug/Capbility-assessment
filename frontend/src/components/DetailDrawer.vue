<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { api, label, time } from "../api";
import type { AssessmentResult, Detail, RequestLog } from "../types";
import ClusterTrends from "./ClusterTrends.vue";
import { nextAction } from "../experience";
const props = defineProps<{ jobId: string; jobIds: string[] }>();
const emit = defineEmits<{
  close: [];
  open: [id: string];
  run: [id: string];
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
const selectedAssessment = ref(0);
const assessments = computed<AssessmentResult[]>(() => {
  if (detail.value?.assessments) return detail.value.assessments;
  if (!detail.value || !row.value) return [];
  return [
    {
      index: 1,
      recommendation: row.value.recommendation,
      status: row.value.status,
      note: row.value.note,
      warnings: row.value.warnings,
      last_dates: row.value.last_dates,
      charts: detail.value.charts,
      reference: detail.value.reference,
      peers: detail.value.peers,
    },
  ];
});
const currentAssessment = computed(
  () => assessments.value[selectedAssessment.value],
);
watch(
  () => assessments.value.length,
  (length) => {
    if (selectedAssessment.value >= length) selectedAssessment.value = 0;
  },
);
const index = computed(() => props.jobIds.indexOf(props.jobId));
const previous = computed(() =>
  index.value > 0 ? props.jobIds[index.value - 1] : null,
);
const next = computed(() =>
  index.value >= 0 ? props.jobIds[index.value + 1] : null,
);
const retrying = ref(false);
const errorLogs = computed(() =>
  logs.value.filter(
    (item) =>
      item.error_stage ||
      ["failed", "incomplete", "exhausted", "interrupted"].includes(
        item.outcome,
      ),
  ),
);
const json = (value: unknown) => JSON.stringify(value, null, 2);
const bytes = (value: number | null) => {
  if (value === null) return "大小未知";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KiB`;
  return `${(value / 1024 / 1024).toFixed(1)} MiB`;
};
const copy = (value: unknown) => navigator.clipboard?.writeText(json(value));
const stageName = (stage: string | null) =>
  ({
    connect: "网络连接",
    read: "响应读取",
    http: "HTTP 状态",
    decode: "JSON 解析",
    validation: "字段校验",
    worker: "任务执行",
  })[stage || ""] || "请求处理";
async function reassess() {
  if (!row.value || !detail.value || retrying.value) return;
  retrying.value = true;
  try {
    const result = await api<{ run_ids: string[] }>("/batches", {
      method: "POST",
      body: JSON.stringify({
        system_ids: [row.value.system_id],
        mode: row.value.mode,
        options: detail.value.options,
      }),
    });
    emit("run", result.run_ids[0]!);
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
    const result = await api<{ run_ids: string[] }>(
      `/runs/${row.value.run_id}/retry`,
      { method: "POST" },
    );
    emit("run", result.run_ids[0]!);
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
      `/jobs/${props.jobId}/logs?offset=${reset ? 0 : logs.value.length}&limit=20`,
    );
    if (!alive || id !== props.jobId) return;
    logs.value = reset ? result : [...logs.value, ...result];
    hasMore.value = result.length === 20;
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
    if (["exchange", "errors"].includes(tab.value)) await loadLogs(true);
  } catch (e) {
    if (alive && id === props.jobId) error.value = String(e);
  }
}
watch(
  () => props.jobId,
  () => {
    detail.value = null;
    selectedAssessment.value = 0;
    logs.value = [];
    hasMore.value = false;
    void refresh();
  },
  { immediate: true },
);
watch(tab, () => {
  if (["exchange", "errors"].includes(tab.value)) void loadLogs(true);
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
            <span v-if="row?.source === 'sample'" class="mock-badge"
              >示例接口数据</span
            >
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
            ['exchange', '请求与响应'],
            ['errors', '异常日志'],
          ]"
          :key="item[0]"
          :class="{ active: tab === item[0] }"
          @click="tab = item[0]!"
        >
          {{ item[1] }}
        </button>
      </nav>
      <div v-if="detail && row" class="drawer-body">
        <section
          v-if="assessments.length > 1 && ['overview', 'trends'].includes(tab)"
          class="assessment-result-picker"
        >
          <label
            >评估结果
            <select
              v-model.number="selectedAssessment"
              aria-label="选择评估结果"
            >
              <option
                v-for="(assessment, resultIndex) in assessments"
                :key="assessment.index"
                :value="resultIndex"
              >
                结果 {{ assessment.index }} / {{ assessments.length }} ·
                {{ label(assessment.status) }}
              </option>
            </select>
          </label>
          <p>
            均属于当前请求集群，按接口原顺序完整保留。机器数量不按结果条数累加。
          </p>
        </section>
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
              @click="tab = 'errors'"
            >
              查看异常日志
            </button>
          </section>
          <div
            v-if="assessments.length > 1 && currentAssessment"
            class="detail-summary"
          >
            <b>结果 {{ currentAssessment.index }}</b
            ><span :class="['status', currentAssessment.status]">{{
              label(currentAssessment.status)
            }}</span>
            <span v-if="currentAssessment.note">{{
              currentAssessment.note
            }}</span>
          </div>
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
                  {{ currentAssessment?.recommendation.CPU || "—" }} /
                  {{ currentAssessment?.recommendation.内存 || "—" }}
                </td>
              </tr>
              <tr>
                <td>磁盘总容量</td>
                <td>接口未提供</td>
                <td>{{ currentAssessment?.recommendation.磁盘 || "—" }}</td>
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
            <dd>{{ currentAssessment?.reference || "未提供" }}</dd>
            <dt>同城集群</dt>
            <dd>{{ currentAssessment?.peers.join("、") || "未提供" }}</dd>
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
            <h3>
              数据质量提示{{ assessments.length > 1 ? "（全部结果）" : "" }}
            </h3>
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
            :key="currentAssessment?.index"
            :charts="currentAssessment?.charts || []"
            v-model:days="days"
            v-model:zoom="zoom"
          />
          <div v-if="!currentAssessment?.charts.length" class="empty">
            尚未取得历史数据
          </div></template
        >
        <template v-if="tab === 'exchange'"
          ><div class="section-heading">
            <div>
              <h3>请求与响应</h3>
              <p>按请求倒序排列，默认展开最近一次；响应摘要最多保留 64 KiB。</p>
            </div>
            <button @click="loadLogs(true)">刷新记录</button>
          </div>
          <details
            v-for="(log, logIndex) in logs"
            :key="log.id"
            class="exchange-item"
            :open="logIndex === 0"
          >
            <summary>
              <span
                ><span :class="['status', log.outcome]">{{
                  label(log.outcome)
                }}</span
                ><b>第 {{ log.attempt }} 次请求</b
                ><small
                  >采集轮次 {{ log.collection_round }} ·
                  {{ time(log.started) }}</small
                ></span
              ><span
                ><small
                  >HTTP {{ log.http_status || "—" }} ·
                  {{
                    log.finished
                      ? (log.finished - log.started).toFixed(2) + " 秒"
                      : "执行中"
                  }}</small
                ><b>展开</b></span
              >
            </summary>
            <div class="exchange-grid">
              <section>
                <header>
                  <b>请求参数</b
                  ><button
                    class="text-button"
                    @click="copy(log.request_payload || detail.request_payload)"
                  >
                    复制
                  </button>
                </header>
                <pre>{{
                  json(log.request_payload || detail.request_payload)
                }}</pre>
              </section>
              <section>
                <header>
                  <b>响应摘要</b
                  ><span
                    >{{ bytes(log.response_bytes) }}
                    <em v-if="log.response_truncated">已截断</em></span
                  >
                </header>
                <pre v-if="log.response_excerpt">{{
                  log.response_excerpt
                }}</pre>
                <pre v-else-if="logIndex === 0 && detail.fallback_response">{{
                  detail.fallback_response.excerpt
                }}</pre>
                <p v-else class="empty compact">
                  {{ log.finished ? "该历史记录未保存响应正文" : "等待响应" }}
                </p>
              </section>
            </div>
            <p v-if="log.message" class="exchange-message">{{ log.message }}</p>
          </details>
          <p v-if="!logs.length" class="empty compact">
            暂无本执行请求记录；当前结果可能沿用了历史成功任务。
          </p>
          <details
            v-if="!logs.length && detail.fallback_response"
            class="exchange-item"
            open
          >
            <summary>
              <span
                ><span class="status success">结果快照</span
                ><b>当前保存的原始结果</b></span
              >
              <span
                ><small>{{ bytes(detail.fallback_response.bytes) }}</small
                ><b>展开</b></span
              >
            </summary>
            <div class="exchange-grid">
              <section>
                <header><b>请求参数</b></header>
                <pre>{{ json(detail.request_payload) }}</pre>
              </section>
              <section>
                <header>
                  <b>响应摘要</b
                  ><span
                    >{{ bytes(detail.fallback_response.bytes) }}
                    <em v-if="detail.fallback_response.truncated"
                      >已截断</em
                    ></span
                  >
                </header>
                <pre>{{ detail.fallback_response.excerpt }}</pre>
              </section>
            </div>
          </details>
          <button v-if="hasMore" :disabled="loadingLogs" @click="loadLogs()">
            加载更多
          </button></template
        >
        <template v-if="tab === 'errors'">
          <div class="section-heading">
            <div>
              <h3>异常日志</h3>
              <p>区分连接、响应、解析和字段校验问题，方便判断是否需要重试。</p>
            </div>
            <button @click="loadLogs(true)">刷新记录</button>
          </div>
          <article v-for="log in errorLogs" :key="log.id" class="error-log">
            <header>
              <span :class="['status', log.outcome]">{{
                label(log.outcome)
              }}</span
              ><b>{{ stageName(log.error_stage) }}</b
              ><small
                >第 {{ log.attempt }} 次请求 · {{ time(log.started) }}</small
              >
            </header>
            <dl>
              <dt>错误类型</dt>
              <dd>{{ log.error_type || "业务结果异常" }}</dd>
              <dt>HTTP 状态</dt>
              <dd>{{ log.http_status || "未收到响应" }}</dd>
              <dt>异常原因</dt>
              <dd>{{ log.message || "未提供" }}</dd>
              <dt>响应证据</dt>
              <dd>
                {{
                  log.response_excerpt
                    ? `${bytes(log.response_bytes)}${log.response_truncated ? "，已截断" : ""}`
                    : "无响应正文"
                }}
              </dd>
            </dl>
            <button
              v-if="log.response_excerpt"
              class="text-button"
              @click="tab = 'exchange'"
            >
              查看该请求响应 →
            </button>
          </article>
          <div v-if="!errorLogs.length" class="empty compact">
            <b>没有异常请求记录</b><span>当前集群的请求均已正常完成。</span>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.assessment-result-picker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin-bottom: 16px;
  padding: 12px 14px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 5px;
}
.assessment-result-picker label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
}
.assessment-result-picker p {
  color: var(--ink-2);
  font-size: 12px;
}
</style>
