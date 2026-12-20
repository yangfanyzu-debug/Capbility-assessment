<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { getExpStatview } from "./map/api";
import { resolveSystemId } from "./map/resSystems";
import {
  buildExpIndex,
  buildOverviewViews,
  type ExpIndex,
  type OverviewModule,
  type OverviewSystem,
} from "./map/overview";
import { OVERVIEW_VIEWS } from "./map/overview-config";

export interface OverviewStats {
  systems: number;
  modules: number;
  exp: number;
  views: number;
  expLoaded: boolean;
  expError: boolean;
}

const emit = defineEmits<{
  openSystem: [id: string];
  statsChange: [stats: OverviewStats];
}>();

const POPOVER_WIDTH = 248;
const POPOVER_ROW_HEIGHT = 35;
const POPOVER_MAX_HEIGHT = 480;
const CLOSE_DELAY_MS = 140;

const expIndex = ref<ExpIndex>(buildExpIndex([]));
const statLoaded = ref(false);
const statError = ref(false);

onMounted(async () => {
  window.addEventListener("keydown", onKeydown);
  window.addEventListener("scroll", onWindowScroll, true);
  window.addEventListener("resize", closeNow);
  try {
    const rows = await getExpStatview();
    expIndex.value = buildExpIndex(rows);
    statLoaded.value = true;
  } catch {
    statError.value = true;
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  window.removeEventListener("scroll", onWindowScroll, true);
  window.removeEventListener("resize", closeNow);
  clearCloseTimer();
});

const views = computed(() =>
  buildOverviewViews(OVERVIEW_VIEWS, resolveSystemId, expIndex.value),
);
const systemCount = computed(() =>
  views.value.reduce((total, view) => total + view.systemCount, 0),
);
const moduleCount = computed(() =>
  views.value.reduce((total, view) => total + view.modules.length, 0),
);
const totalExp = computed(() =>
  views.value.reduce((total, view) => total + view.expTotal, 0),
);

watch(
  [systemCount, moduleCount, totalExp, statLoaded, statError],
  () => {
    emit("statsChange", {
      systems: systemCount.value,
      modules: moduleCount.value,
      exp: totalExp.value,
      views: views.value.length,
      expLoaded: statLoaded.value,
      expError: statError.value,
    });
  },
  { immediate: true },
);

interface PopoverState {
  module: OverviewModule;
  moduleLabel: string;
  x: number;
  y: number;
}

const popover = ref<PopoverState | null>(null);
let closeTimer: number | undefined;

const popoverStyle = computed(() => {
  const current = popover.value;
  if (!current) return {};
  return {
    left: `${current.x}px`,
    top: `${current.y}px`,
    width: `${POPOVER_WIDTH}px`,
  };
});

function clearCloseTimer() {
  if (closeTimer !== undefined) {
    window.clearTimeout(closeTimer);
    closeTimer = undefined;
  }
}

function closeNow() {
  clearCloseTimer();
  popover.value = null;
}

function scheduleClose() {
  clearCloseTimer();
  closeTimer = window.setTimeout(() => {
    popover.value = null;
    closeTimer = undefined;
  }, CLOSE_DELAY_MS);
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") closeNow();
}

function onWindowScroll(event: Event) {
  const target = event.target;
  if (target instanceof Element && target.closest(".so-popover")) return;
  closeNow();
}

function openOverflow(mod: OverviewModule, anchor: HTMLElement) {
  clearCloseTimer();
  const rect = anchor.getBoundingClientRect();
  const height = Math.min(
    POPOVER_MAX_HEIGHT,
    46 + mod.systems.length * POPOVER_ROW_HEIGHT,
  );
  let x = rect.right + 10;
  if (x + POPOVER_WIDTH > window.innerWidth - 8) {
    x = rect.left - POPOVER_WIDTH - 10;
  }
  x = Math.max(8, Math.min(x, window.innerWidth - POPOVER_WIDTH - 8));
  let y = rect.top - 6;
  y = Math.max(8, Math.min(y, window.innerHeight - height - 8));
  popover.value = { module: mod, moduleLabel: mod.name, x, y };
}

function onOverflowEnter(mod: OverviewModule, event: Event) {
  const anchor = event.currentTarget;
  if (anchor instanceof HTMLElement) openOverflow(mod, anchor);
}

function pickSystem(system: OverviewSystem) {
  if (!system.systemId) return;
  closeNow();
  emit("openSystem", system.systemId);
}
</script>

<template>
  <div class="wb-page wb-map-page so-page">
    <section class="wb-governance-map so-map" aria-label="系统总览">
      <section
        v-for="view in views"
        :key="view.key"
        class="wb-map-lane so-lane"
        :class="{ 'so-lane--filled': view.modules.length > 0 }"
      >
        <aside class="wb-map-axis">
          <span class="wb-map-axis-icon" aria-hidden="true">
            <svg v-if="view.key === 'user'" viewBox="0 0 24 24">
              <path d="M12 4v5M12 15v5M5 12h5M14 12h5" />
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="4" r="2" />
              <circle cx="12" cy="20" r="2" />
              <circle cx="4" cy="12" r="2" />
              <circle cx="20" cy="12" r="2" />
            </svg>
            <svg v-else-if="view.key === 'platform'" viewBox="0 0 24 24">
              <path d="M4 5h16v5H4zM4 14h16v5H4zM8 7.5h.01M8 16.5h.01" />
            </svg>
            <svg v-else-if="view.key === 'function'" viewBox="0 0 24 24">
              <path d="M8 5h12M8 12h12M8 19h12M3 5h1M3 12h1M3 19h1" />
            </svg>
            <svg v-else viewBox="0 0 24 24">
              <ellipse cx="12" cy="6" rx="7" ry="3" />
              <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
              <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
            </svg>
          </span>
          <b>{{ view.label }}</b>
        </aside>

        <div v-if="view.modules.length" class="so-module-grid">
          <section
            v-for="mod in view.modules"
            :key="mod.key"
            class="so-module"
            :class="{
              'so-module--double': mod.columns === 2,
              'so-module--medium': mod.size === 'md',
              'so-module--full': mod.fillsHeight,
            }"
          >
            <div class="so-module__slots">
              <button
                v-for="sys in mod.visible"
                :key="sys.name"
                type="button"
                class="so-system"
                :class="{ 'has-exp': sys.expNo > 0, 'is-disabled': !sys.systemId }"
                :title="
                  sys.systemId
                    ? sys.name
                    : `${sys.name}（未匹配到 system_id）`
                "
                @click="pickSystem(sys)"
              >
                <span class="so-system__name">{{ sys.name }}</span>
                <em
                  v-if="sys.expNo > 0"
                  class="so-system__badge"
                  :title="`异常数量：${sys.expNo}`"
                  >{{ sys.expNo }}</em
                >
              </button>

              <button
                v-if="mod.hasOverflow"
                type="button"
                class="so-overflow"
                :class="{ 'has-exp': mod.hiddenExp > 0 }"
                :aria-label="`${mod.name}还有 ${mod.overflow.length} 个系统，悬浮查看全部`"
                :aria-expanded="popover?.module.key === mod.key"
                @mouseenter="onOverflowEnter(mod, $event)"
                @mouseleave="scheduleClose"
                @focus="onOverflowEnter(mod, $event)"
                @blur="scheduleClose"
                @click="onOverflowEnter(mod, $event)"
              >
                <span class="so-overflow__dots" aria-hidden="true">……</span>
                <em
                  v-if="mod.hiddenExp > 0"
                  class="so-system__badge"
                  :title="`省略系统异常数量：${mod.hiddenExp}`"
                  >{{ mod.hiddenExp }}</em
                >
              </button>
            </div>
          </section>
        </div>

        <div v-else class="so-empty">
          <b>{{ view.label }}内容待补充</b>
          <span>该视角的模块与系统将在后续接入</span>
        </div>
      </section>
    </section>

    <Teleport to="body">
      <div
        v-if="popover"
        class="so-popover"
        role="dialog"
        :aria-label="`${popover.moduleLabel}全部系统`"
        :style="popoverStyle"
        @mouseenter="clearCloseTimer"
        @mouseleave="scheduleClose"
      >
        <header>
          <b>全部系统</b>
          <span>共 {{ popover.module.systems.length }} 个系统</span>
        </header>
        <ul>
          <li v-for="sys in popover.module.systems" :key="sys.name">
            <button
              type="button"
              class="so-popover__item"
              :class="{ 'has-exp': sys.expNo > 0 }"
              :disabled="!sys.systemId"
              :title="
                sys.systemId ? sys.name : `${sys.name}（未匹配到 system_id）`
              "
              @click="pickSystem(sys)"
            >
              <span class="so-popover__name">{{ sys.name }}</span>
              <em v-if="sys.expNo > 0">{{ sys.expNo }}</em>
            </button>
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>
