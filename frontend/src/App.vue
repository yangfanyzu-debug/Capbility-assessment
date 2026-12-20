<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AssessmentView from "./components/AssessmentView.vue";
import SystemOverview from "./governance/SystemOverview.vue";
import type { OverviewStats } from "./governance/SystemOverview.vue";
import GovernanceRules from "./governance/GovernanceRules.vue";
import MyGovernance from "./governance/MyGovernance.vue";
import ResourceApplication from "./governance/ResourceApplication.vue";
import SystemProfile from "./governance/system-profile/SystemProfile.vue";
import { USE_MOCK as PROFILE_MOCK } from "./governance/system-profile/api";
import ReportList from "./governance/report-management/report/index.vue";
import ReportDetail from "./governance/report-management/report/detail.vue";
import ReportPreview from "./governance/report-management/preview/index.vue";
import AuditPrompt from "./governance/report-management/audit-prompt/index.vue";
import ReportAuditWorkbench from "./governance/report-management/audit-workbench/index.vue";
import ScalingView from "./governance/report-management/scaling/index.vue";
import DailyView from "./governance/report-management/daily/index.vue";

type Page =
  | "map"
  | "overview"
  | "profile"
  | "knowledge"
  | "simulate"
  | "assessment"
  | "reports"
  | "audit-prompts"
  | "scaling"
  | "daily"
  | "report-detail"
  | "report-preview"
  | "report-audit-workbench";
const pages: Page[] = [
  "map",
  "overview",
  "profile",
  "knowledge",
  "simulate",
  "assessment",
  "reports",
  "audit-prompts",
  "scaling",
  "daily",
];
const pageNames: Record<Page, string> = {
  map: "系统总览",
  overview: "存量治理 / 我的治理",
  profile: "存量治理 / 系统画像",
  knowledge: "存量治理 / 治理规则",
  simulate: "增量管控 / 资源申请",
  assessment: "增量管控 / 容量评估",
  reports: "报告管理 / 报告列表",
  "audit-prompts": "报告管理 / AI审核管理",
  scaling: "报告管理 / 扩缩容报表",
  daily: "报告管理 / 日报管理",
  "report-detail": "报告管理 / 报告详情",
  "report-preview": "DOCX预览",
  "report-audit-workbench": "AI审核工作台",
};
const navGroups: {
  label: string;
  items: { id: Page; label: string; glyph: string }[];
}[] = [
  { label: "", items: [{ id: "map", label: "系统总览", glyph: "▦" }] },
  {
    label: "存量治理",
    items: [
      { id: "overview", label: "我的治理", glyph: "☷" },
      { id: "profile", label: "系统画像", glyph: "◇" },
      { id: "knowledge", label: "治理规则", glyph: "▥" },
    ],
  },
  {
    label: "增量管控",
    items: [
      { id: "simulate", label: "资源申请", glyph: "♧" },
      { id: "assessment", label: "容量评估", glyph: "▤" },
    ],
  },
  {
    label: "报告管理",
    items: [
      { id: "reports", label: "报告管理", glyph: "▤" },
      { id: "audit-prompts", label: "AI审核管理", glyph: "✦" },
      { id: "scaling", label: "扩缩容报表", glyph: "⇅" },
      { id: "daily", label: "日报管理", glyph: "◫" },
    ],
  },
];

interface HashRoute {
  page: Page;
  params: Record<string, string>;
  query: Record<string, string>;
}

function parseHash(): HashRoute {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const query: Record<string, string> = {};
  new URLSearchParams(queryPart).forEach((value, key) => {
    query[key] = value;
  });
  const segments = pathPart.split("/").filter(Boolean);
  // 报告管理隐藏路由（对应 ruoyi 的 /report-management/* 路由）
  if (segments[0] === "report-management") {
    if (segments[1] === "reports" && segments[2]) {
      return { page: "report-detail", params: { id: segments[2] }, query };
    }
    if (segments[1] === "preview" && segments[2]) {
      return {
        page: "report-preview",
        params: { versionId: segments[2] },
        query,
      };
    }
    if (segments[1] === "audit-workbench" && segments[2]) {
      return {
        page: "report-audit-workbench",
        params: { reportId: segments[2] },
        query,
      };
    }
    return { page: "reports", params: {}, query };
  }
  const candidate = pathPart;
  return {
    page: pages.includes(candidate as Page) ? (candidate as Page) : "map",
    params: {},
    query,
  };
}

const route = ref<HashRoute>(parseHash());
const page = ref<Page>(route.value.page);
const contentRef = ref<HTMLElement | null>(null);
const assessmentVisited = ref(page.value === "assessment");
const profileVisited = ref(page.value === "profile");
const reportsVisited = ref(page.value === "reports");
const promptsVisited = ref(page.value === "audit-prompts");
const scalingVisited = ref(page.value === "scaling");
const dailyVisited = ref(page.value === "daily");
const selectedSystemId = ref("payment");
const focusCluster = ref("");
const mapStats = ref<OverviewStats>({
  systems: 0,
  modules: 0,
  exp: 0,
  views: 0,
  expLoaded: false,
  expError: false,
});
const navQuery = ref("");
const drawerOpen = ref(false);
const agentDraft = ref("");
const agentMessages = ref<string[]>([]);
const filteredNav = computed(() =>
  navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.includes(navQuery.value.trim()),
      ),
    }))
    .filter((group) => group.items.length),
);

function setPage(next: Page) {
  page.value = next;
  route.value = { page: next, params: {}, query: {} };
  if (next === "assessment") assessmentVisited.value = true;
  if (next === "profile") profileVisited.value = true;
  if (next === "reports") reportsVisited.value = true;
  if (next === "audit-prompts") promptsVisited.value = true;
  if (next === "scaling") scalingVisited.value = true;
  if (next === "daily") dailyVisited.value = true;
  window.location.hash = next;
  drawerOpen.value = false;
}

function openSystem(id: string) {
  selectedSystemId.value = id;
  focusCluster.value = "";
  setPage("profile");
}

function openProfile(id: string, cluster: string) {
  selectedSystemId.value = id;
  focusCluster.value = cluster;
  setPage("profile");
}

function syncHash() {
  route.value = parseHash();
  page.value = route.value.page;
  if (page.value === "assessment") assessmentVisited.value = true;
  if (page.value === "profile") profileVisited.value = true;
  if (page.value === "reports") reportsVisited.value = true;
  if (page.value === "audit-prompts") promptsVisited.value = true;
  if (page.value === "scaling") scalingVisited.value = true;
  if (page.value === "daily") dailyVisited.value = true;
}

function submitAgentDraft() {
  const text = agentDraft.value.trim();
  if (!text) return;
  agentMessages.value.push(text);
  agentDraft.value = "";
}

function skipToContent() {
  contentRef.value?.focus();
}

onMounted(() => window.addEventListener("hashchange", syncHash));
onBeforeUnmount(() => window.removeEventListener("hashchange", syncHash));
</script>

<template>
  <ReportPreview
    v-if="page === 'report-preview'"
    :version-id="route.params.versionId || ''"
  />
  <ReportAuditWorkbench
    v-else-if="page === 'report-audit-workbench'"
    :report-id="route.params.reportId || ''"
    :audit-id="route.query.auditId || ''"
  />
  <div v-else class="wb-shell">
    <a class="wb-skip" href="#workbench-content" @click.prevent="skipToContent"
      >跳至主要内容</a
    >
    <aside class="wb-sidebar">
      <button class="wb-brand" @click="setPage('map')">
        <span class="wb-brand-symbol">◉</span
        ><span><strong>CAPACITY</strong><small>WORKBENCH</small></span>
      </button>
      <label class="wb-nav-search"
        ><span>⌕</span
        ><input
          v-model="navQuery"
          type="search"
          aria-label="搜索治理菜单"
          placeholder="搜索治理菜单"
      /></label>
      <nav aria-label="治理导航">
        <section
          v-for="group in filteredNav"
          :key="group.label || 'top'"
          class="wb-nav-group"
        >
          <div v-if="group.label" class="wb-nav-heading">
            {{ group.label }}
            <small>{{
              group.label === "存量治理"
                ? "STOCK"
                : group.label === "报告管理"
                  ? "REPORT"
                  : "INCREMENT"
            }}</small>
          </div>
          <button
            v-for="item in group.items"
            :key="item.id"
            class="wb-nav-item"
            :class="{
              active:
                page === item.id ||
                (page === 'report-detail' && item.id === 'reports'),
            }"
            :aria-current="
              page === item.id ||
              (page === 'report-detail' && item.id === 'reports')
                ? 'page'
                : undefined
            "
            @click="setPage(item.id)"
          >
            <span class="wb-nav-glyph">{{ item.glyph }}</span
            >{{ item.label }}
          </button>
        </section>
      </nav>
      <div class="wb-sidebar-note">
        <strong>演示工作台</strong
        ><small>容量评估连接项目后端；其余菜单展示示例数据。</small>
      </div>
    </aside>

    <div class="wb-stage">
      <header class="wb-header">
        <div>
          <small>CAPACITY WORKBENCH</small
          ><strong>{{ pageNames[page] }}</strong>
        </div>
        <div v-if="page === 'map'" class="wb-header-stats" aria-label="系统总览指标">
          <span><b>{{ mapStats.systems }}</b> 系统</span>
          <span><b>{{ mapStats.modules }}</b> 模块</span>
          <span
            :class="{ 'is-exp': mapStats.exp > 0 }"
            :title="mapStats.expError ? '异常数量获取失败，请稍后重试' : ''"
            ><b>{{ mapStats.expLoaded ? mapStats.exp : "—" }}</b> 异常数量</span
          >
          <span><b>{{ mapStats.views }}</b> 治理视角</span>
        </div>
        <span v-else class="wb-header-source">{{
          page === "assessment"
            ? "容量评估 · 当前数据"
            : page === "profile"
              ? PROFILE_MOCK
                ? "系统画像 · 示例数据"
                : "系统画像 · 当前数据"
              : ["reports", "audit-prompts", "report-detail", "scaling", "daily"].includes(page)
                ? "报告管理 · 接口数据"
                : "治理演示数据"
        }}</span>
      </header>
      <div
        id="workbench-content"
        ref="contentRef"
        class="wb-content"
        :class="{
          'wb-content-assessment': page === 'assessment',
          'wb-content-map': page === 'map',
          'wb-content-profile': page === 'profile',
        }"
        :role="page === 'assessment' ? undefined : 'main'"
        tabindex="-1"
      >
        <SystemOverview
          v-show="page === 'map'"
          @open-system="openSystem"
          @stats-change="mapStats = $event"
        />
        <MyGovernance
          v-show="page === 'overview'"
          :system-id="selectedSystemId"
          @select-system="selectedSystemId = $event"
          @open-profile="openProfile"
        />
        <SystemProfile
          v-if="profileVisited"
          v-show="page === 'profile'"
          :system-id="selectedSystemId"
          :focus-cluster="focusCluster"
          @select-system="
            selectedSystemId = String($event).toLowerCase();
            focusCluster = '';
          "
        />
        <GovernanceRules v-show="page === 'knowledge'" />
        <ResourceApplication v-show="page === 'simulate'" />
        <AssessmentView
          v-if="assessmentVisited"
          v-show="page === 'assessment'"
          :active="page === 'assessment'"
        />
        <ReportList v-if="reportsVisited" v-show="page === 'reports'" />
        <AuditPrompt v-if="promptsVisited" v-show="page === 'audit-prompts'" />
        <ScalingView v-if="scalingVisited" v-show="page === 'scaling'" />
        <DailyView v-if="dailyVisited" v-show="page === 'daily'" />
        <ReportDetail
          v-if="page === 'report-detail'"
          :report-id="route.params.id || ''"
        />
      </div>
    </div>

    <button
      v-if="page !== 'assessment' && page !== 'map'"
      class="wb-agent-button"
      aria-label="打开演示工作记录"
      @click="drawerOpen = true"
    >
      演示记录 <span>▤</span>
    </button>
    <div
      v-if="drawerOpen"
      class="wb-modal-backdrop wb-agent-backdrop"
      @click.self="drawerOpen = false"
    >
      <aside
        class="wb-agent-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="演示工作记录"
      >
        <header>
          <div>
            <span class="wb-kicker">DEMO WORK LOG</span>
            <h2>容量治理工作记录</h2>
            <p>仅用于体验界面，不会调用 Agent 或写入工单。</p>
          </div>
          <button aria-label="关闭演示工作记录" @click="drawerOpen = false">
            ×
          </button>
        </header>
        <div class="wb-agent-records">
          <article>
            <small>08:00 · 示例</small><strong>取数与完整性检查</strong>
            <p>展示系统画像、组件和集群信号的关联方式。</p>
          </article>
          <article>
            <small>08:18 · 示例</small><strong>GreatDB 节点负载倾斜</strong>
            <p>演示先检查归档策略，再决定是否扩容的治理判断。</p>
          </article>
          <article v-for="(message, index) in agentMessages" :key="index">
            <small>本地输入 · {{ index + 1 }}</small
            ><strong>你的记录</strong>
            <p>{{ message }}</p>
          </article>
        </div>
        <form @submit.prevent="submitAgentDraft">
          <label for="agent-draft">添加本地演示记录</label
          ><textarea
            id="agent-draft"
            v-model="agentDraft"
            rows="3"
            placeholder="输入你的分析备注…"
          ></textarea
          ><button class="wb-primary">添加记录</button>
        </form>
      </aside>
    </div>
  </div>
</template>
