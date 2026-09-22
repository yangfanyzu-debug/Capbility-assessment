<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { api } from "./api";
import type {
  Activity,
  Options,
  System,
  SystemTask,
  SystemTaskDetail,
} from "./types";
import ConfigDialog from "./components/ConfigDialog.vue";
import DetailDrawer from "./components/DetailDrawer.vue";
import SystemPicker from "./components/SystemPicker.vue";
import SystemWorkspace from "./components/SystemWorkspace.vue";
import TaskCenter from "./components/TaskCenter.vue";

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
  scenario: "success",
});
const mode = ref("mock");
const realEnabled = ref(false);
const environment = ref("local");
const storage = ref("");
const initialized = ref(false);
const pickerOpen = ref(false);
const configOpen = ref(false);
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
const jobId = ref("");
const error = ref("");
const notice = ref("");
let taskRevision = 0;
let detailRevision = 0;
let activityRevision = 0;
let timer = 0;
let searchTimer = 0;

const currentJobIds = computed(
  () =>
    currentTask.value?.components.flatMap((component) =>
      component.clusters.map((cluster) => cluster.job_id),
    ) || [],
);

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

async function openTask(id: string) {
  currentRunId.value = id;
  currentTask.value = null;
  jobId.value = "";
  await loadTask();
}

function backToTasks() {
  currentRunId.value = "";
  currentTask.value = null;
  jobId.value = "";
  void loadTasks();
}

async function start() {
  if (!selected.value.length || submitting.value) return;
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
        mode: mode.value,
        options: options.value,
      }),
    });
    notice.value = result.reused.length
      ? `已生成 ${count} 项系统任务，其中 ${result.reused.length} 项关联正在运行的评估。`
      : `已创建 ${count} 项系统评估任务。`;
    selected.value = [];
    pickerOpen.value = false;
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

watch(mode, () => {
  activityReady.value = false;
  void refreshActivity();
});
watch([taskStatus, taskPage], loadTasks);
watch(taskQuery, () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => {
    taskPage.value = 1;
    void loadTasks();
  }, 250);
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
    await Promise.all([loadTasks(), refreshActivity()]);
  } catch (reason) {
    error.value = String(reason);
  }
  let tick = 0;
  timer = window.setInterval(() => {
    if (++tick % 4 === 0) void refreshActivity();
    void loadTasks();
    if (currentTask.value?.active) void loadTask();
  }, 3000);
});
onBeforeUnmount(() => {
  window.clearInterval(timer);
  window.clearTimeout(searchTimer);
});
</script>

<template>
  <div class="app-shell">
    <aside class="rail">
      <span class="rail-brand">CD</span
      ><span class="rail-env">{{ environment }}</span>
    </aside>
    <main>
      <header class="topbar">
        <button class="brand-path" @click="backToTasks">
          <b>Capacity Desk</b><span>/ 系统容量评估</span>
        </button>
        <div class="button-row">
          <button v-if="currentRunId" @click="backToTasks">任务中心</button
          ><button @click="configOpen = true">评估配置</button
          ><button class="primary" @click="pickerOpen = true">
            ＋ 发起新评估
          </button>
        </div>
      </header>
      <div v-if="error" class="error" role="alert">
        {{ error
        }}<button @click="currentRunId ? loadTask() : loadTasks()">重试</button>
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
      <SystemWorkspace
        v-if="currentTask"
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
        :loading="tasksLoading"
        v-model:q="taskQuery"
        v-model:status="taskStatus"
        v-model:page="taskPage"
        @open="openTask"
        @refresh="loadTasks"
      />
      <footer class="page-footer">
        <span>系统 → 组件 → 集群</span
        ><small>{{
          storage === "sqlite-demo"
            ? "本地模拟存储 · SQLite"
            : "持久化存储 · MySQL"
        }}</small>
      </footer>
    </main>
    <SystemPicker
      v-if="pickerOpen"
      v-model:selected="selected"
      v-model:mode="mode"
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
      :mode="mode"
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
  </div>
</template>
