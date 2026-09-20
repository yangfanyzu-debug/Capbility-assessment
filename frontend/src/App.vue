<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { api, label, time } from "./api";
import type { Batch, Options, System } from "./types";
import DetailDrawer from "./components/DetailDrawer.vue";
import SystemPicker from "./components/SystemPicker.vue";
import ResultsPanel from "./components/ResultsPanel.vue";
import ConfigDialog from "./components/ConfigDialog.vue";
import HistoryDialog from "./components/HistoryDialog.vue";
const systems = ref<System[]>([]);
const selected = ref<string[]>([]);
const picking = ref(true);
const configOpen = ref(false);
const historyOpen = ref(false);
const options = ref<Options>({
  profile_concurrency: 2,
  capacity_concurrency: 2,
  profile_timeout: 120,
  capacity_timeout: 120,
  collection_interval: 600,
  collection_retries: 5,
  transport_retries: 2,
  transport_delay: 30,
  stale_days: 7,
  scenario: "success",
});
const mode = ref("mock");
const realEnabled = ref(false);
const environment = ref("local");
const storage = ref("");
const currentId = ref(localStorage.getItem("capacity.batch") || "");
const batch = ref<Batch | null>(null);
const page = ref(1);
const q = ref("");
const status = ref("");
const moduleFilter = ref("");
const idc = ref("");
const systemFilter = ref("");
const jobId = ref("");
const error = ref("");
const notice = ref("");
const submitting = ref(false);
const initialized = ref(false);
const totalPages = computed(() =>
  Math.max(1, Math.ceil((batch.value?.total || 0) / 15)),
);
const finishedSystems = computed(
  () =>
    batch.value?.runs.filter((r) => !["queued", "running"].includes(r.status))
      .length || 0,
);
const filters = () =>
  new URLSearchParams({
    q: q.value,
    status: status.value,
    module: moduleFilter.value,
    idc: idc.value,
    system_id: systemFilter.value,
  });
let timer = 0;
let revision = 0;
async function loadBatch() {
  if (!currentId.value) return;
  const token = ++revision;
  try {
    const data = await api<Batch>(
      `/batches/${currentId.value}?${filters()}&page=${page.value}`,
    );
    if (token !== revision) return;
    batch.value = data;
    if (page.value > totalPages.value) page.value = totalPages.value;
    error.value = "";
  } catch (e) {
    if (token === revision) error.value = String(e);
  }
}
function selectBatch(id: string) {
  batch.value = null;
  currentId.value = id;
  localStorage.setItem("capacity.batch", id);
  page.value = 1;
  q.value = "";
  status.value = "";
  moduleFilter.value = "";
  idc.value = "";
  systemFilter.value = "";
  historyOpen.value = false;
  void loadBatch();
}
async function start() {
  if (!selected.value.length || submitting.value) return;
  submitting.value = true;
  error.value = "";
  try {
    const result = await api<{ id: string; reused: string[] }>("/batches", {
      method: "POST",
      body: JSON.stringify({
        system_ids: selected.value,
        mode: mode.value,
        options: options.value,
      }),
    });
    notice.value = result.reused.length
      ? `已关联运行中的系统：${result.reused.join("、")}，沿用原配置与计数。`
      : "新评估已创建，Worker 将在后台执行。";
    picking.value = false;
    selectBatch(result.id);
  } catch (e) {
    error.value = String(e);
  } finally {
    submitting.value = false;
  }
}
async function retry(id: string) {
  if (submitting.value) return;
  submitting.value = true;
  try {
    const result = await api<{ id: string }>(`/runs/${id}/retry`, {
      method: "POST",
    });
    notice.value = "补充评估已创建，原始记录保持不变。";
    selectBatch(result.id);
  } catch (e) {
    error.value = String(e);
  } finally {
    submitting.value = false;
  }
}
watch([q, status, moduleFilter, idc, systemFilter], () => {
  page.value = 1;
  void loadBatch();
});
watch(page, () => void loadBatch());
onMounted(async () => {
  try {
    const [catalog, settings] = await Promise.all([
      api<System[]>("/systems"),
      api<{
        defaults: Options;
        real_enabled: boolean;
        environment: string;
        storage: string;
      }>("/config"),
    ]);
    systems.value = catalog;
    options.value = settings.defaults;
    realEnabled.value = settings.real_enabled;
    environment.value = settings.environment;
    storage.value = settings.storage;
    initialized.value = true;
    await loadBatch();
  } catch (e) {
    error.value = String(e);
  }
  timer = window.setInterval(() => {
    if (batch.value?.active || (!batch.value && currentId.value))
      void loadBatch();
  }, 2500);
});
onBeforeUnmount(() => window.clearInterval(timer));
</script>
<template>
  <div class="app-shell">
    <aside class="rail">
      <div class="brand-symbol">C<span>↗</span></div>
      <span class="rail-label">CAPACITY<br />DESK</span>
      <div class="rail-line"></div>
      <span class="rail-bottom">资源 · 观察 · 评估</span>
    </aside>
    <main>
      <header class="topbar">
        <span class="breadcrumb">运行管理 <span>/</span> 集群容量评估</span>
        <div class="button-row">
          <span class="environment"><i></i>{{ environment }}</span
          ><button @click="historyOpen = true">历史任务</button
          ><button @click="configOpen = true">评估配置</button>
        </div>
      </header>
      <section class="page-title">
        <div>
          <span class="eyebrow">CAPACITY ASSESSMENT / 01</span>
          <h1>让每一份规格，有据可查。</h1>
          <p>批量评估系统集群，结合历史趋势核对资源推荐。</p>
        </div>
        <div class="title-note">
          <b>异步执行 · 持久保存</b><span>离开页面后，评估仍会继续。</span>
        </div>
      </section>
      <div v-if="error" class="error" role="alert">
        {{ error }} <button @click="loadBatch()">重试加载</button>
      </div>
      <div v-if="notice" class="notice" role="status">
        {{ notice
        }}<button
          class="text-button"
          aria-label="关闭提示"
          @click="notice = ''"
        >
          ×
        </button>
      </div>
      <SystemPicker
        v-model:selected="selected"
        v-model:mode="mode"
        v-model:picking="picking"
        :systems="systems"
        :options="options"
        :real-enabled="realEnabled"
        :submitting="submitting"
        :initialized="initialized"
        @start="start"
      />
      <template v-if="batch">
        <section class="task-heading">
          <div>
            <span class="eyebrow">CURRENT ASSESSMENT</span>
            <h2>
              {{ batch.active ? "评估进行中" : "评估已结束" }}
              <span v-if="batch.mode === 'mock'" class="mock-badge"
                >模拟任务</span
              >
            </h2>
            <p>
              {{ time(batch.created) }} · 批次 {{ batch.id.slice(0, 8) }} · 系统
              {{ finishedSystems }}/{{ batch.runs.length }}
            </p>
          </div>
          <button @click="loadBatch">刷新进度</button>
        </section>
        <section class="stats-grid">
          <button
            :class="['stat', 'success-stat', { chosen: status === 'success' }]"
            @click="status = status === 'success' ? '' : 'success'"
          >
            <span>评估成功</span><strong>{{ batch.counts.success }}</strong
            ><small>规格已返回</small></button
          ><button
            :class="['stat', { chosen: status === 'collecting' }]"
            @click="status = status === 'collecting' ? '' : 'collecting'"
          >
            <span>等待采集</span><strong>{{ batch.counts.waiting }}</strong
            ><small>到时自动重试</small>
          </button>
          <div class="stat">
            <span>需要关注</span><strong>{{ batch.counts.failed }}</strong
            ><small>失败 / 耗尽 / 结果不完整</small>
          </div>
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
          :open="batch.runs.some((r) => r.status === 'profile_failed')"
        >
          <summary>
            系统执行明细
            <span>{{ batch.runs.length }} 个系统 · 画像失败在此查看</span>
          </summary>
          <article v-for="run in batch.runs" :key="run.id">
            <b>{{ run.system_id }}</b
            ><span>{{ run.system_name }}</span
            ><span :class="['status', run.status]">{{ label(run.status) }}</span
            ><small>{{ run.note }}</small
            ><span v-if="run.parent_id" class="mock-badge">补充评估</span
            ><button
              v-if="run.profile_job_id"
              @click="jobId = run.profile_job_id"
            >
              画像记录</button
            ><button
              v-if="['profile_failed', 'partial'].includes(run.status)"
              :disabled="submitting"
              @click="retry(run.id)"
            >
              重试未完成项
            </button>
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
          @detail="jobId = $event"
        />
      </template>
      <section v-else class="welcome-state">
        <div class="welcome-mark">↗</div>
        <h2>从一个系统开始，建立评估依据。</h2>
        <p>
          选择系统后开始评估。返回的推荐规格、历史曲线与请求记录会保存在同一个任务中。
        </p>
        <div>
          <span>01 取得系统画像</span><span>02 逐集群评估</span
          ><span>03 核对趋势与规格</span>
        </div>
      </section>
      <footer class="page-footer">
        CAPACITY DESK <span>数据有来源，判断有边界。</span
        ><small>{{
          storage === "sqlite-demo"
            ? "本地模拟存储 · SQLite"
            : "持久化存储 · MySQL"
        }}</small>
      </footer>
    </main>
    <DetailDrawer
      v-if="jobId"
      :key="jobId"
      :job-id="jobId"
      @open="jobId = $event"
      @close="jobId = ''"
    />
    <ConfigDialog
      v-if="configOpen"
      v-model="options"
      @close="configOpen = false"
    />
    <HistoryDialog
      v-if="historyOpen"
      @close="historyOpen = false"
      @select="selectBatch"
    />
  </div>
</template>
