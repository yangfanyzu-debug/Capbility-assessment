<script setup lang="ts">
import { computed, ref } from "vue";
import { label, time } from "../api";
import { duration } from "../experience";
import type { Activity, Options, System } from "../types";
const props = defineProps<{
  systems: System[];
  activity: Record<string, Activity>;
  activityReady: boolean;
  options: Options;
  realEnabled: boolean;
  submitting: boolean;
  initialized: boolean;
}>();
const emit = defineEmits<{ start: []; close: [] }>();
const selected = defineModel<string[]>("selected", { required: true });
const mode = defineModel<string>("mode", { required: true });
const systemSearch = ref("");
const sector = ref("");
const recentOnly = ref(false);
const sectors = computed(() => [
  ...new Set(props.systems.map((system) => system.板块)),
]);
const plannedReuse = computed(
  () => selected.value.filter((id) => props.activity[id]?.active).length,
);
const visibleSystems = computed(() =>
  props.systems.filter(
    (system) =>
      (!sector.value || system.板块 === sector.value) &&
      (!recentOnly.value || !!props.activity[system.系统ID]) &&
      `${system.系统ID} ${system.系统名称} ${system.板块}`
        .toLowerCase()
        .includes(systemSearch.value.toLowerCase()),
  ),
);
function toggle(id: string) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((item) => item !== id)
    : [...selected.value, id];
}
function selectVisible() {
  selected.value = [
    ...new Set([
      ...selected.value,
      ...visibleSystems.value.map((item) => item.系统ID),
    ]),
  ];
}
</script>

<template>
  <div
    class="overlay centered"
    @click.self="emit('close')"
    @keydown.esc="emit('close')"
  >
    <section
      class="picker-modal"
      v-focus-trap
      role="dialog"
      aria-modal="true"
      aria-label="发起系统评估"
    >
      <header class="picker-header">
        <div>
          <p class="eyebrow">NEW ASSESSMENT</p>
          <h2>发起系统评估</h2>
          <p>可同时选择多个系统，提交后每个系统形成一项独立任务。</p>
        </div>
        <button aria-label="关闭系统选择" @click="emit('close')">关闭 ×</button>
      </header>
      <div class="picker-controls">
        <input
          v-model="systemSearch"
          class="search-input"
          placeholder="搜索系统名称、ID 或板块"
          aria-label="搜索系统"
        />
        <select v-model="sector" aria-label="筛选系统板块">
          <option value="">全部板块</option>
          <option v-for="item in sectors" :key="item">{{ item }}</option>
        </select>
        <label class="recent-toggle"
          ><input v-model="recentOnly" type="checkbox" />最近评估</label
        >
        <button class="text-button" @click="selectVisible">
          选择匹配的 {{ visibleSystems.length }} 个
        </button>
        <button class="text-button" @click="selected = []">清空</button>
      </div>
      <div class="system-grid picker-grid">
        <label
          v-for="system in visibleSystems"
          :key="system.系统ID"
          class="system-choice"
          :class="{ selected: selected.includes(system.系统ID) }"
        >
          <input
            type="checkbox"
            :checked="selected.includes(system.系统ID)"
            @change="toggle(system.系统ID)"
          />
          <span
            ><b>{{ system.系统ID }}</b
            ><span>{{ system.系统名称 }}</span
            ><span
              v-if="activityReady && activity[system.系统ID]"
              class="recent-state"
              >{{ label(activity[system.系统ID]!.status) }} ·
              {{ time(activity[system.系统ID]!.created) }}</span
            ></span
          >
          <small>{{ system.系统重要性级别 }}</small>
        </label>
        <p v-if="!visibleSystems.length" class="empty compact">
          没有匹配的系统
        </p>
      </div>
      <section class="selection-review">
        <div class="selected-summary">
          <div>
            <b>已选择 {{ selected.length }} 个系统</b>
            <p v-if="activityReady">
              新建 {{ selected.length - plannedReuse }} 项，关联
              {{ plannedReuse }} 项运行中任务
            </p>
            <p v-else>提交时由后台确认新建或关联。</p>
          </div>
          <div class="selected-tags">
            <button
              v-for="id in selected"
              :key="id"
              :aria-label="`移除系统 ${id}`"
              @click="toggle(id)"
            >
              {{ id }} ×
            </button>
          </div>
        </div>
      </section>
      <footer class="picker-footer">
        <div>
          <select v-model="mode" aria-label="数据模式">
            <option value="mock">模拟测试</option>
            <option value="real" :disabled="!realEnabled">
              真实接口{{ realEnabled ? "" : "（未配置）" }}
            </option></select
          ><span
            >采集重试 {{ options.collection_retries }} 次 · 间隔
            {{ duration(options.collection_interval) }}</span
          >
        </div>
        <div class="button-row">
          <button @click="emit('close')">取消</button
          ><button
            class="primary"
            :disabled="!selected.length || submitting || !initialized"
            @click="emit('start')"
          >
            {{
              submitting
                ? "正在创建任务…"
                : `创建 ${selected.length} 项系统任务`
            }}
          </button>
        </div>
      </footer>
    </section>
  </div>
</template>
