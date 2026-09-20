<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { api, label, time } from "./api";
import { outcomeLabel } from "./experience";
import { useResultView } from "./useResultView";
import type { Activity, Batch, Options, System } from "./types";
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
const view = useResultView();
const { page, q, status, moduleFilter, idc, systemFilter } = view;
const activity = ref<Record<string, Activity>>({});
const activityReady = ref(false);
let activityRevision = 0;
async function refreshActivity() {
  const token = ++activityRevision;
  try {
    const data = await api<Record<string, Activity>>(
      `/system-activity?mode=${mode.value}`,
    );
    if (token === activityRevision) {
      activity.value = data;
      activityReady.value = true;
    }
  } catch {
    if (token === activityRevision) activityReady.value = false;
  }
}
watch(mode, () => {
  activityReady.value = false;
  void refreshActivity();
});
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
async function selectBatch(id: string) {
  view.save(currentId.value);
  batch.value = null;
  currentId.value = id;
  localStorage.setItem("capacity.batch", id);
  await view.restore(id);
  historyOpen.value = false;
  await loadBatch();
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
    await selectBatch(result.id);
    void refreshActivity();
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
    await selectBatch(result.id);
    void refreshActivity();
  } catch (e) {
    error.value = String(e);
  } finally {
    submitting.value = false;
  }
}
watch([q, status, moduleFilter, idc, systemFilter], () => {
  if (view.isRestoring()) return;
  page.value = 1;
  view.save(currentId.value);
  void loadBatch();
});
watch(page, () => {
  if (!view.isRestoring()) {
    view.save(currentId.value);
    void loadBatch();
  }
});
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
    await view.restore(currentId.value);
    await loadBatch();
    await refreshActivity();
  } catch (e) {
    error.value = String(e);
  }
  let tick = 0;
  timer = window.setInterval(() => {
    if (++tick % 4 === 0) void refreshActivity();
    if (batch.value?.active || (!batch.value && currentId.value))
      void loadBatch();
  }, 2500);
});
onBeforeUnmount(() => window.clearInterval(timer));
</script>
<template>
  <div class="app-shell">
    <aside class="rail">
      <span class="rail-brand">CD</span>
      <span class="rail-env">{{ environment }}</span>
    </aside>
    <main>
      <header class="topbar">
        <span class="breadcrumb">运行管理 <span>/</span> 集群容量评估</span>
        <div class="button-row">
          <button @click="historyOpen = true">历史任务</button
          ><button class="primary" @click="configOpen = true">评估配置</button>
        </div>
      </header>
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
        :activity="activity"
        :activity-ready="activityReady"
        :options="options"
        :real-enabled="realEnabled"
        :submitting="submitting"
        :initialized="initialized"
        @start="start"
      />
      <template v-if="batch">
        <section class="task-heading">
          <div>
            <h2>
              {{ outcomeLabel(batch.outcome) }}
              <span v-if="batch.mode === 'mock'" class="mock-badge"
                >模拟任务</span
              >
            </h2>
            <p class="muted">
              {{ time(batch.created) }} · 批次 {{ batch.id.slice(0, 8) }} · 系统
              {{ finishedSystems }}/{{ batch.runs.length }}
            </p>
          </div>
          <button @click="loadBatch">刷新进度</button>
        </section>
        <section class="stats-grid">
          <button
            :class="['stat', { chosen: status === 'success' }]"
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
          <button
            :class="['stat', { chosen: status === 'attention' }]"
            @click="status = status === 'attention' ? '' : 'attention'"
          >
            <span>需要关注</span><strong>{{ batch.counts.failed }}</strong
            ><small>点击查看失败 / 耗尽 / 不完整</small>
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
            batch.runs.some((r) => r.status === 'profile_failed')
          "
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
              {{
                run.status === "profile_failed"
                  ? "重试画像"
                  : "重试该系统未完成项"
              }}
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
        <p class="muted">
          选择系统开始评估。返回的推荐规格、历史曲线与请求记录会保存在同一个任务中。
        </p>
      </section>
      <footer class="page-footer">
        <small>{{
          storage === "sqlite-demo"
            ? "本地模拟存储 · SQLite"
            : "持久化存储 · MySQL"
        }}</small>
      </footer>
    </main>
    <DetailDrawer
      v-if="jobId"
      :job-id="jobId"
      :job-ids="batch?.job_ids || []"
      @open="jobId = $event"
      @batch="
        jobId = '';
        selectBatch($event);
      "
      @close="jobId = ''"
    />
    <ConfigDialog
      v-if="configOpen"
      v-model="options"
      :mode="mode"
      @close="configOpen = false"
    />
    <HistoryDialog
      v-if="historyOpen"
      @close="historyOpen = false"
      @select="selectBatch"
    />
  </div>
</template>
