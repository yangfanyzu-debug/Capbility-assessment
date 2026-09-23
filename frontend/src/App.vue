<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AssessmentView from "./components/AssessmentView.vue";
import GovernanceMap from "./governance/GovernanceMap.vue";
import GovernanceRules from "./governance/GovernanceRules.vue";
import MyGovernance from "./governance/MyGovernance.vue";
import ResourceApplication from "./governance/ResourceApplication.vue";
import SystemProfile from "./governance/SystemProfile.vue";

type Page =
  "map" | "overview" | "profile" | "knowledge" | "simulate" | "assessment";
const pages: Page[] = [
  "map",
  "overview",
  "profile",
  "knowledge",
  "simulate",
  "assessment",
];
const pageNames: Record<Page, string> = {
  map: "系统总览",
  overview: "存量治理 / 我的治理",
  profile: "存量治理 / 系统画像",
  knowledge: "存量治理 / 治理规则",
  simulate: "增量管控 / 资源申请",
  assessment: "增量管控 / 容量评估",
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
];

function pageFromHash(): Page {
  const candidate = window.location.hash.slice(1);
  return pages.includes(candidate as Page) ? (candidate as Page) : "map";
}

const page = ref<Page>(pageFromHash());
const contentRef = ref<HTMLElement | null>(null);
const assessmentVisited = ref(page.value === "assessment");
const selectedSystemId = ref("payment");
const focusCluster = ref("");
const navQuery = ref("");
const drawerOpen = ref(false);
const moreOpen = ref(false);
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
  if (next === "assessment") assessmentVisited.value = true;
  window.location.hash = next;
  drawerOpen.value = false;
  moreOpen.value = false;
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
  page.value = pageFromHash();
  if (page.value === "assessment") assessmentVisited.value = true;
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
  <div class="wb-shell" :class="{ 'wb-shell-map': page === 'map' }">
    <a class="wb-skip" href="#workbench-content" @click.prevent="skipToContent"
      >跳至主要内容</a
    >
    <aside class="wb-sidebar">
      <button class="wb-brand" @click="setPage('map')">
        <span v-if="page === 'map'" class="wb-brand-orbit" aria-hidden="true"
          ><i></i
        ></span>
        <span v-else class="wb-brand-symbol">◉</span>
        <span
          ><strong>CAPACITY</strong
          ><small>{{
            page === "map" ? "AGENT / 02" : "WORKBENCH"
          }}</small></span
        >
      </button>
      <label class="wb-nav-search"
        ><svg v-if="page === 'map'" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span v-else>⌕</span
        ><input
          v-model="navQuery"
          type="search"
          aria-label="搜索治理菜单"
          :placeholder="page === 'map' ? '搜索页面 / 会话' : '搜索治理菜单'"
        /><kbd v-if="page === 'map'">⌘P</kbd></label
      >
      <nav aria-label="治理导航">
        <section
          v-for="group in filteredNav"
          :key="group.label || 'top'"
          class="wb-nav-group"
        >
          <div v-if="group.label" class="wb-nav-heading">
            {{ group.label }}
            <small>{{
              group.label === "存量治理" ? "STOCK" : "INCREMENT"
            }}</small>
          </div>
          <button
            v-for="item in group.items"
            :key="item.id"
            class="wb-nav-item"
            :class="{ active: page === item.id }"
            :aria-current="page === item.id ? 'page' : undefined"
            @click="setPage(item.id)"
          >
            <svg
              v-if="page === 'map'"
              class="wb-nav-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <template v-if="item.id === 'map'">
                <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
              </template>
              <template v-else-if="item.id === 'overview'">
                <path d="M8 5h12M8 12h12M8 19h12M3 5h1M3 12h1M3 19h1" />
              </template>
              <template v-else-if="item.id === 'profile'">
                <path d="M12 4v5M12 15v5M5 12h5M14 12h5" />
                <circle cx="12" cy="12" r="3" />
                <circle cx="12" cy="4" r="2" />
                <circle cx="12" cy="20" r="2" />
                <circle cx="4" cy="12" r="2" />
                <circle cx="20" cy="12" r="2" />
              </template>
              <template v-else-if="item.id === 'knowledge'">
                <path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z" />
                <path d="M20 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
              </template>
              <template v-else-if="item.id === 'simulate'">
                <path d="M4 18V9m5 9V5m5 13v-7m5 7V3" />
              </template>
              <template v-else>
                <path d="M4 5h16v5H4zM4 14h16v5H4zM8 7.5h.01M8 16.5h.01" />
              </template>
            </svg>
            <span v-else class="wb-nav-glyph">{{ item.glyph }}</span
            >{{ item.label }}
          </button>
        </section>
      </nav>
      <div v-if="page === 'map'" class="wb-map-side-status">
        <span class="wb-map-live-dot" aria-hidden="true"></span>
        <div><b>演示工作台</b><small>容量评估连接项目后端</small></div>
      </div>
      <div v-else class="wb-sidebar-note">
        <strong>演示工作台</strong
        ><small>容量评估连接项目后端；其余菜单展示示例数据。</small>
      </div>
    </aside>

    <div class="wb-stage">
      <header class="wb-header">
        <div>
          <small>{{
            page === "map" ? "Capacity Workbench" : "CAPACITY WORKBENCH"
          }}</small
          ><strong>{{ pageNames[page] }}</strong>
        </div>
        <div v-if="page === 'map'" class="wb-map-top-actions">
          <button
            class="wb-map-icon-button"
            aria-label="打开演示工作记录"
            @click="drawerOpen = true"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2H4.5L6 16Z" />
              <path d="M10 20a2 2 0 0 0 4 0" />
            </svg>
            <span class="wb-map-icon-dot" aria-hidden="true"></span>
          </button>
          <button
            class="wb-map-icon-button"
            aria-label="更多菜单"
            :aria-expanded="moreOpen"
            @click="moreOpen = !moreOpen"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="5" cy="12" r="1.6" />
              <circle cx="12" cy="12" r="1.6" />
              <circle cx="19" cy="12" r="1.6" />
            </svg>
          </button>
          <button
            class="wb-map-avatar"
            aria-label="示例用户菜单"
            :aria-expanded="moreOpen"
            @click="moreOpen = !moreOpen"
          >
            杨
          </button>
          <div v-if="moreOpen" class="wb-map-more-menu">
            <button @click="setPage('simulate')">资源申请</button>
            <button @click="setPage('assessment')">容量评估</button>
          </div>
        </div>
        <span v-else class="wb-header-source">{{
          page === "assessment" ? "容量评估 · 当前数据" : "治理演示数据"
        }}</span>
      </header>
      <div
        id="workbench-content"
        ref="contentRef"
        class="wb-content"
        :class="{ 'wb-content-assessment': page === 'assessment' }"
        :role="page === 'assessment' ? undefined : 'main'"
        tabindex="-1"
      >
        <GovernanceMap v-show="page === 'map'" @open-system="openSystem" />
        <MyGovernance
          v-show="page === 'overview'"
          :system-id="selectedSystemId"
          @select-system="selectedSystemId = $event"
          @open-profile="openProfile"
        />
        <SystemProfile
          v-show="page === 'profile'"
          :system-id="selectedSystemId"
          :focus-cluster="focusCluster"
          @select-system="
            selectedSystemId = $event;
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
      </div>
    </div>

    <button
      v-if="page === 'map'"
      class="wb-map-agent-float"
      aria-label="打开演示工作记录"
      @click="drawerOpen = true"
    >
      <span class="wb-map-agent-bubble"
        ><b>Capacity Agent</b><small>点击查看演示工作记录</small></span
      >
      <span class="wb-map-agent-bot" aria-hidden="true"
        ><span class="wb-map-agent-antenna"></span
        ><span class="wb-map-agent-face"><i></i><i></i><em></em></span
        ><span class="wb-map-agent-body"><i>3</i></span></span
      >
    </button>
    <button
      v-else-if="page !== 'assessment'"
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
