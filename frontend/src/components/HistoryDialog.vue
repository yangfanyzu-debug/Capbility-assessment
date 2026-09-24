<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { outcomeLabel } from "../experience";
import { api, time } from "../api";
import type { HistoryItem } from "../types";
const emit = defineEmits<{ close: []; select: [id: string] }>();
const history = ref<HistoryItem[]>([]);
const historyPage = ref(1);
const historyTotal = ref(0);
const error = ref("");
const search = ref("");
const outcome = ref("");
let revision = 0;
async function loadHistory() {
  const token = ++revision;
  try {
    const data = await api<{ items: HistoryItem[]; total: number }>(
      `/batches?page=${historyPage.value}&${new URLSearchParams({ q: search.value, outcome: outcome.value })}`,
    );
    if (token !== revision) return;
    error.value = "";
    history.value = data.items;
    historyTotal.value = data.total;
  } catch (e) {
    if (token === revision) error.value = String(e);
  }
}
onMounted(loadHistory);
watch(historyPage, loadHistory);
watch([search, outcome], () => {
  historyPage.value = 1;
  void loadHistory();
});
</script>
<template>
  <div
    class="overlay centered"
    @click.self="emit('close')"
    @keydown.esc="emit('close')"
  >
    <section
      class="modal"
      v-focus-trap
      role="dialog"
      aria-modal="true"
      aria-label="历史任务"
    >
      <header class="section-heading">
        <div>
          <h2>历史任务</h2>
          <p v-if="error" class="error">{{ error }}</p>
        </div>
        <button @click="emit('close')">关闭 ×</button>
      </header>
      <div class="filter-bar">
        <input
          v-model="search"
          aria-label="搜索历史系统"
          placeholder="搜索系统名称或 ID"
        /><select v-model="outcome" aria-label="历史任务状态">
          <option value="">全部状态</option>
          <option
            v-for="state in [
              'running',
              'completed',
              'partial',
              'failed',
              'empty',
            ]"
            :value="state"
            :key="state"
          >
            {{ outcomeLabel(state) }}
          </option>
        </select>
      </div>
      <button
        v-for="item in history"
        :key="item.id"
        class="history-item"
        @click="emit('select', item.id)"
      >
        <span
          ><b
            >{{ item.systems.join(" / ") }}
            <span v-if="item.supplementary" class="mock-badge"
              >补充评估</span
            ></b
          ><small>{{ time(item.created) }} · {{ item.id.slice(0, 8) }}</small
          ><small>{{ item.system_names.join(" / ") }}</small
          ><small
            >成功 {{ item.counts.success }} · 集群异常
            {{ item.counts.failed }} · 画像失败
            {{ item.profile_failures }}</small
          ></span
        ><span
          >{{ item.mode === "mock" ? "历史模拟" : "接口" }} ·
          {{ outcomeLabel(item.outcome) }} →</span
        >
      </button>
      <div v-if="!history.length" class="empty compact">暂无历史任务</div>
      <footer class="pagination">
        <button :disabled="historyPage <= 1" @click="historyPage--">
          上一页</button
        ><span
          >{{ historyPage }} /
          {{ Math.max(1, Math.ceil(historyTotal / 15)) }}</span
        ><button
          :disabled="historyPage * 15 >= historyTotal"
          @click="historyPage++"
        >
          下一页
        </button>
      </footer>
    </section>
  </div>
</template>
