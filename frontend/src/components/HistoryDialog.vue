<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { api, time } from "../api";
import type { HistoryItem } from "../types";
const emit = defineEmits<{ close: []; select: [id: string] }>();
const history = ref<HistoryItem[]>([]);
const historyPage = ref(1);
const historyTotal = ref(0);
const error = ref("");
async function loadHistory() {
  try {
    const data = await api<{ items: HistoryItem[]; total: number }>(
      `/batches?page=${historyPage.value}`,
    );
    history.value = data.items;
    historyTotal.value = data.total;
  } catch (e) {
    error.value = String(e);
  }
}
onMounted(loadHistory);
watch(historyPage, loadHistory);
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
          <span class="eyebrow">ASSESSMENT HISTORY</span>
          <h2>历史任务</h2>
          <p v-if="error" class="error">{{ error }}</p>
        </div>
        <button @click="emit('close')">关闭 ×</button>
      </header>
      <button
        v-for="item in history"
        :key="item.id"
        class="history-item"
        @click="emit('select', item.id)"
      >
        <span
          ><b>{{ item.systems.join(" / ") }}</b
          ><small
            >{{ time(item.created) }} · {{ item.id.slice(0, 8) }}</small
          ></span
        ><span
          >{{ item.mode === "mock" ? "模拟" : "真实" }} ·
          {{ item.active ? "进行中" : "已结束" }} →</span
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
