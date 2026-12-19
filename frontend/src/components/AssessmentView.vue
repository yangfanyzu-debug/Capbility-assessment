<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { api } from "../api";
import { useResultView } from "../useResultView";
import type {
  Activity,
  Batch,
  Options,
  System,
  SystemTask,
  SystemTaskDetail,
} from "../types";
import BatchSummary from "./BatchSummary.vue";
import ConfigDialog from "./ConfigDialog.vue";
import DetailDrawer from "./DetailDrawer.vue";
import HistoryDialog from "./HistoryDialog.vue";
import SystemPicker from "./SystemPicker.vue";
import SystemWorkspace from "./SystemWorkspace.vue";
import TaskCenter from "./TaskCenter.vue";

const props = defineProps<{ active: boolean }>();

const systems = ref<System[]>([]);
const selected = ref<string[]>([]);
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
});
const realEnabled = ref(false);
const upstreamSource = ref("production");
const environment = ref("local");
const initialized = ref(false);
const pickerOpen = ref(false);
const configOpen = ref(false);
const historyOpen = ref(false);
const submitting = ref(false);
const activity = ref<Record<string, Activity>>({});
const activityReady = ref(false);
const tasks = ref<SystemTask[]>([]);
const taskTotal = ref(0);
const taskPage = ref(1);
const taskQuery = ref("");
const taskStatus = ref("");
const tasksLoading = ref(false);
const currentRunId = ref("");
const currentTask = ref<SystemTaskDetail | null>(null);
const currentBatchId = ref("");
const batch = ref<Batch | null>(null);
const resultView = useResultView();
const {
  page: resultPage,
  q: resultQuery,
  status: resultStatus,
  moduleFilter,
  idc,
  systemFilter,
} = resultView;
const jobId = ref("");
const error = ref("");
const notice = ref("");
let taskRevision = 0;
let detailRevision = 0;
let batchRevision = 0;
let activityRevision = 0;
let timer = 0;
let searchTimer = 0;

const currentJobIds = computed(
  () =>
    batch.value?.job_ids ||
    currentTask.value?.components.flatMap((component) =>
      component.clusters.map((cluster) => cluster.job_id),
    ) ||
    [],
);

const resultFilters = () =>
  new URLSearchParams({
    q: resultQuery.value,
    status: resultStatus.value,
    module: moduleFilter.value,
    idc: idc.value,
    system_id: systemFilter.value,
  });

async function refreshActivity() {
  const token = ++activityRevision;
  try {
    const data = await api<Record<string, Activity>>(
      "/system-activity?mode=real",
    );
    if (token === activityRevision) {
      activity.value = data;
      activityReady.value = true;
    }
  } catch {
    if (token === activityRevision) activityReady.value = false;
  }
}

async function loadTasks() {
  const token = ++taskRevision;
  tasksLoading.value = true;
  try {
    const query = new URLSearchParams({
      page: String(taskPage.value),
      size: "20",
      q: taskQuery.value,
      status: taskStatus.value,
    });
    const data = await api<{ items: SystemTask[]; total: number }>(
      `/runs?${query}`,
    );
    if (token !== taskRevision) return;
    tasks.value = data.items;
    taskTotal.value = data.total;
    error.value = "";
  } catch (reason) {
    if (token === taskRevision) error.value = String(reason);
  } finally {
    if (token === taskRevision) tasksLoading.value = false;
  }
}

async function loadTask() {
  if (!currentRunId.value) return;
  const token = ++detailRevision;
  try {
    const data = await api<SystemTaskDetail>(`/runs/${currentRunId.value}`);
    if (token === detailRevision) {
      currentTask.value = data;
      error.value = "";
    }
  } catch (reason) {
    if (token === detailRevision) error.value = String(reason);
  }
}

async function loadBatch() {
  if (!currentBatchId.value) return;
  const token = ++batchRevision;
  try {
    const data = await api<Batch>(
      `/batches/${currentBatchId.value}?${resultFilters()}&page=${resultPage.value}`,
    );
    if (token !== batchRevision) return;
    batch.value = data;
    const totalPages = Math.max(1, Math.ceil(data.total / 15));
    if (resultPage.value > totalPages) resultPage.value = totalPages;
    error.value = "";
  } catch (reason) {
    if (token === batchRevision) error.value = String(reason);
  }
}

async function selectBatch(id: string) {
  resultView.save(currentBatchId.value);
  currentRunId.value = "";
  currentTask.value = null;
  jobId.value = "";
  batch.value = null;
  currentBatchId.value = id;
  localStorage.setItem("capacity.batch", id);
  await resultView.restore(id);
  historyOpen.value = false;
  await loadBatch();
}

async function openTask(id: string) {
  currentBatchId.value = "";
  batch.value = null;
  currentRunId.value = id;
  currentTask.value = null;
  jobId.value = "";
  await loadTask();
}

function backToTasks() {
  currentBatchId.value = "";
  batch.value = null;
  currentRunId.value = "";
  currentTask.value = null;
  jobId.value = "";
  void loadTasks();
}

async function start() {
  if (!selected.value.length || submitting.value || !realEnabled.value) return;
  submitting.value = true;
  error.value = "";
  try {
    const count = selected.value.length;
    const result = await api<{
      id: string;
      reused: string[];
      run_ids: string[];
    }>("/batches", {
      method: "POST",
      body: JSON.stringify({
        system_ids: selected.value,
        options: options.value,
      }),
    });
    notice.value = result.reused.length
      ? `已生成 ${count} 项系统任务，其中 ${result.reused.length} 项关联正在运行的评估。`
      : `已创建 ${count} 项系统评估任务。`;
    selected.value = [];
    pickerOpen.value = false;
    localStorage.setItem("capacity.batch", result.id);
    backToTasks();
    await refreshActivity();
  } catch (reason) {
    error.value = String(reason);
  } finally {
    submitting.value = false;
  }
}

async function retry(runId: string) {
  if (submitting.value) return;
  submitting.value = true;
  try {
    const result = await api<{ run_ids: string[] }>(`/runs/${runId}/retry`, {
      method: "POST",
    });
    notice.value = "补充评估已创建，成功集群结果将继续沿用。";
    await openTask(result.run_ids[0]!);
    void refreshActivity();
  } catch (reason) {
    error.value = String(reason);
  } finally {
    submitting.value = false;
  }
}

watch(taskStatus, () => {
  if (taskPage.value !== 1) taskPage.value = 1;
  else void loadTasks();
});
watch(taskPage, loadTasks);
watch(taskQuery, () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => {
    if (taskPage.value !== 1) taskPage.value = 1;
    else void loadTasks();
  }, 250);
});
watch([resultQuery, resultStatus, moduleFilter, idc, systemFilter], () => {
  if (resultView.isRestoring() || !currentBatchId.value) return;
  resultView.save(currentBatchId.value);
  if (resultPage.value !== 1) resultPage.value = 1;
  else void loadBatch();
});
watch(resultPage, () => {
  if (resultView.isRestoring() || !currentBatchId.value) return;
  resultView.save(currentBatchId.value);
  void loadBatch();
});

onMounted(async () => {
  try {
    const [catalog, settings] = await Promise.all([
      api<System[]>("/systems"),
      api<{
        defaults: Options;
        real_enabled: boolean;
        upstream_source: string;
        environment: string;
      }>("/config"),
    ]);
    systems.value = catalog;
    options.value = settings.defaults;
    realEnabled.value = settings.real_enabled;
    upstreamSource.value = settings.upstream_source;
    environment.value = settings.environment;
    initialized.value = true;
    await Promise.all([loadTasks(), refreshActivity()]);
  } catch (reason) {
    error.value = String(reason);
  }
  let tick = 0;
  timer = window.setInterval(() => {
    if (!props.active) return;
    if (++tick % 4 === 0) void refreshActivity();
    if (!currentRunId.value && !currentBatchId.value) void loadTasks();
    if (batch.value?.active) void loadBatch();
    if (currentTask.value?.active) void loadTask();
  }, 3000);
});
watch(
  () => props.active,
  (active) => {
    if (!active || !initialized.value) return;
    void refreshActivity();
    if (currentRunId.value) void loadTask();
    else if (currentBatchId.value) void loadBatch();
    else void loadTasks();
  },
);
onBeforeUnmount(() => {
  window.clearInterval(timer);
  window.clearTimeout(searchTimer);
});
</script>

<template>
  <div class="app-shell embedded assessment-console">
    <main>
      <header class="topbar">
        <div class="assessment-title">
          <span class="assessment-symbol" aria-hidden="true">▤</span>
          <h2>容量评估</h2>
          <span class="assessment-context">系统与集群资源评估</span>
        </div>
        <div class="button-row">
          <button v-if="currentRunId || currentBatchId" @click="backToTasks">
            任务中心</button
          ><button @click="historyOpen = true">汇总结果</button
          ><button @click="configOpen = true">评估配置</button
          ><button class="primary" @click="pickerOpen = true">
            ＋ 发起新评估
          </button>
        </div>
      </header>
      <div v-if="error" class="error" role="alert">
        {{ error
        }}<button
          @click="
            currentRunId
              ? loadTask()
              : currentBatchId
                ? loadBatch()
                : loadTasks()
          "
        >
          重试
        </button>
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
      <div
        v-if="upstreamSource === 'sample'"
        class="sample-source"
        role="status"
      >
        <span class="source-tag">示例数据</span
        ><span>已连接示例接口，推荐规格与历史曲线仅供流程联调。</span>
      </div>
      <BatchSummary
        v-if="batch"
        :batch="batch"
        v-model:page="resultPage"
        v-model:q="resultQuery"
        v-model:status="resultStatus"
        v-model:module-filter="moduleFilter"
        v-model:idc="idc"
        v-model:system-filter="systemFilter"
        @back="backToTasks"
        @refresh="loadBatch"
        @detail="jobId = $event"
        @system="openTask"
      />
      <section
        v-else-if="currentBatchId"
        class="loading-workspace"
        aria-live="polite"
      >
        <span></span><b>正在读取批次汇总…</b>
      </section>
      <SystemWorkspace
        v-else-if="currentTask"
        :task="currentTask"
        @back="backToTasks"
        @cluster="jobId = $event"
        @retry="retry"
      />
      <section
        v-else-if="currentRunId"
        class="loading-workspace"
        aria-live="polite"
      >
        <span></span><b>正在读取系统任务…</b>
      </section>
      <TaskCenter
        v-else
        :tasks="tasks"
        :total="taskTotal"
        :loading="tasksLoading || (!initialized && !error)"
        v-model:q="taskQuery"
        v-model:status="taskStatus"
        v-model:page="taskPage"
        @open="openTask"
        @refresh="loadTasks"
        @create="pickerOpen = true"
      />
      <footer class="page-footer">
        <span>选择系统任务，逐层查看组件与集群结果</span
        ><small>关闭页面后，评估仍在后台执行</small>
      </footer>
    </main>
    <SystemPicker
      v-if="pickerOpen"
      v-model:selected="selected"
      :systems="systems"
      :activity="activity"
      :activity-ready="activityReady"
      :options="options"
      :real-enabled="realEnabled"
      :submitting="submitting"
      :initialized="initialized"
      @start="start"
      @close="pickerOpen = false"
    />
    <ConfigDialog
      v-if="configOpen"
      v-model="options"
      @close="configOpen = false"
    />
    <DetailDrawer
      v-if="jobId"
      :job-id="jobId"
      :job-ids="currentJobIds"
      @open="jobId = $event"
      @run="
        jobId = '';
        openTask($event);
      "
      @close="jobId = ''"
    />
    <HistoryDialog
      v-if="historyOpen"
      @close="historyOpen = false"
      @select="selectBatch"
    />
  </div>
</template>
