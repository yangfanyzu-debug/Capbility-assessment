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
const emit = defineEmits<{ start: [] }>();
const selected = defineModel<string[]>("selected", { required: true });
const mode = defineModel<string>("mode", { required: true });
const picking = defineModel<boolean>("picking", { required: true });
const systemSearch = ref("");
const sector = ref("");
const recentOnly = ref(false);
const sectors = computed(() => [...new Set(props.systems.map((s) => s.板块))]);
const plannedReuse = computed(
  () => selected.value.filter((id) => props.activity[id]?.active).length,
);
const visibleSystems = computed(() =>
  props.systems.filter(
    (s) =>
      (!sector.value || s.板块 === sector.value) &&
      (!recentOnly.value || !!props.activity[s.系统ID]) &&
      `${s.系统ID} ${s.系统名称} ${s.板块}`
        .toLowerCase()
        .includes(systemSearch.value.toLowerCase()),
  ),
);
function toggle(id: string) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((x) => x !== id)
    : [...selected.value, id];
}
function selectVisible() {
  selected.value = [
    ...new Set([
      ...selected.value,
      ...visibleSystems.value.map((s) => s.系统ID),
    ]),
  ];
}
</script>
<template>
  <section class="selection-panel">
    <header class="section-heading">
      <div>
        <h2>
          选择评估范围
          <span class="count-chip">{{ selected.length }} 个系统</span>
        </h2>
        <p>运行中的系统自动关联；已完成的系统将创建新评估。</p>
      </div>
      <div class="button-row">
        <select v-model="mode" aria-label="数据模式">
          <option value="mock">模拟测试</option>
          <option value="real" :disabled="!realEnabled">
            真实接口{{ realEnabled ? "" : "（未配置）" }}
          </option></select
        ><button @click="picking = !picking">
          {{ picking ? "收起选择" : "展开选择" }}</button
        ><button
          class="primary"
          :disabled="!selected.length || submitting || !initialized"
          @click="emit('start')"
        >
          {{ submitting ? "正在提交…" : "开始评估 ↗" }}
        </button>
      </div>
    </header>
    <template v-if="picking"
      ><div class="picker-toolbar">
        <input
          v-model="systemSearch"
          class="search-input"
          placeholder="搜索系统名称、ID 或板块"
          aria-label="搜索系统"
        /><select v-model="sector" aria-label="筛选系统板块">
          <option value="">全部板块</option>
          <option v-for="item in sectors" :key="item">
            {{ item }}
          </option></select
        ><label class="recent-toggle"
          ><input type="checkbox" v-model="recentOnly" />最近评估</label
        ><button class="text-button" @click="selectVisible">
          选择匹配的 {{ visibleSystems.length }} 个</button
        ><button class="text-button" @click="selected = []">清空</button
        ><span class="muted">共 {{ systems.length }} 个系统</span>
      </div>
      <div class="system-grid">
        <label
          v-for="system in visibleSystems"
          :key="system.系统ID"
          class="system-choice"
          :title="system.系统名称"
          :class="{ selected: selected.includes(system.系统ID) }"
          ><input
            type="checkbox"
            :checked="selected.includes(system.系统ID)"
            @change="toggle(system.系统ID)"
          /><span
            ><b>{{ system.系统ID }}</b
            ><span>{{ system.系统名称 }}</span
            ><span
              v-if="activityReady && activity[system.系统ID]"
              class="recent-state"
              >{{ label(activity[system.系统ID]!.status) }} ·
              {{ time(activity[system.系统ID]!.created) }}</span
            ></span
          ><small>{{ system.系统重要性级别 }}</small></label
        >
        <p v-if="!visibleSystems.length" class="empty compact">
          没有匹配的系统
        </p>
      </div></template
    >
    <div v-if="selected.length" class="selection-review">
      <div class="selected-tags">
        <button
          v-for="id in selected"
          :key="id"
          :aria-label="`移除系统 ${id}`"
          @click="toggle(id)"
        >
          {{ id }} <span>×</span>
        </button>
      </div>
      <p v-if="activityReady">
        本次将新建 <b>{{ selected.length - plannedReuse }}</b> 个系统评估，关联
        <b>{{ plannedReuse }}</b> 个运行中评估。
      </p>
      <p v-else>正在查询最近状态；提交时由后台判定新建或关联。</p>
      <details>
        <summary>查看各系统执行方式</summary>
        <p v-for="id in selected" :key="id">
          {{ id }}：{{
            !activityReady
              ? "状态暂不可用，提交时确认"
              : activity[id]?.active
                ? "关联正在运行的评估，沿用原配置和次数"
                : activity[id]
                  ? "上次已结束，创建新的完整评估"
                  : "首次评估，创建新任务"
          }}
        </p>
      </details>
    </div>
    <div class="selection-footer">
      <span v-if="mode === 'mock'" class="mock-badge">模拟数据</span
      ><span>{{
        mode === "mock"
          ? "仅验证流程，示例内容不代表生产事实。"
          : "使用内网真实接口，结果按本次请求保存。"
      }}</span
      ><span class="footer-config"
        >重试 {{ options.collection_retries }} 次 · 间隔
        {{ duration(options.collection_interval) }}</span
      >
    </div>
  </section>
</template>
