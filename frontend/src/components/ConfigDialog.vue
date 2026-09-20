<script setup lang="ts">
import { computed, ref } from "vue";
import type { Options } from "../types";
const emit = defineEmits<{ close: [] }>();
const options = defineModel<Options>({ required: true });
defineProps<{ mode: string }>();
const draft = ref<Options>({ ...options.value });
const unit = ref(options.value.collection_interval % 60 === 0 ? 60 : 1);
const interval = computed({
  get: () => draft.value.collection_interval / unit.value,
  set: (value: number) => {
    draft.value.collection_interval = value * unit.value;
  },
});
function apply() {
  options.value = { ...draft.value };
  emit("close");
}

const configFields: {
  key: Exclude<keyof Options, "scenario">;
  label: string;
  min: number;
  max: number;
}[] = [
  {
    key: "collection_interval",
    label: "采集重试间隔（秒）",
    min: 1,
    max: 86400,
  },
  {
    key: "collection_retries",
    label: "采集重试次数（不含首次）",
    min: 0,
    max: 20,
  },
  { key: "profile_timeout", label: "画像请求超时（秒）", min: 1, max: 600 },
  { key: "capacity_timeout", label: "容量请求超时（秒）", min: 1, max: 600 },
  { key: "profile_concurrency", label: "画像全局并发上限", min: 1, max: 10 },
  { key: "capacity_concurrency", label: "容量全局并发上限", min: 1, max: 10 },
  { key: "transport_retries", label: "每轮技术重试次数", min: 0, max: 5 },
  {
    key: "transport_delay",
    label: "技术重试基础间隔（秒）",
    min: 1,
    max: 3600,
  },
  { key: "stale_days", label: "数据过旧阈值（天）", min: 1, max: 365 },
];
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
      aria-label="评估配置"
    >
      <header class="section-heading">
        <div>
          <h2>评估配置</h2>
        </div>
        <button @click="emit('close')">关闭 ×</button>
      </header>
      <p class="notice">
        配置随新评估保存。运行中的系统复用原配置；模拟测试可使用秒级间隔。
      </p>
      <form @submit.prevent="apply">
        <div class="config-grid">
          <label
            >采集重试间隔
            <div class="interval-field">
              <input
                v-model.number="interval"
                type="number"
                required
                :min="mode === 'real' ? 60 / unit : 1"
                :max="86400 / unit"
                step="1"
                aria-label="采集重试间隔"
              /><select v-model.number="unit" aria-label="间隔单位">
                <option :value="60">分钟</option>
                <option :value="1">秒</option>
              </select>
            </div></label
          ><label
            >重试次数（不含首次）<input
              v-model.number="draft.collection_retries"
              type="number"
              required
              min="0"
              max="20"
              step="1"
          /></label>
        </div>
        <p class="muted">
          收到“采集中”后等待指定间隔；最多
          {{ draft.collection_retries + 1 }} 轮采集请求，成功即停止。
        </p>
        <details class="advanced-settings">
          <summary>高级设置 · 超时、并发与技术重试</summary>
          <div class="config-grid">
            <label v-for="field in configFields.slice(2)" :key="field.key"
              >{{ field.label
              }}<input
                v-model.number="draft[field.key]"
                type="number"
                required
                :min="field.min"
                :max="field.max"
                step="1"
            /></label>
          </div>
        </details>
        <label v-if="mode === 'mock'" class="scenario-label"
          >模拟场景<select v-model="draft.scenario">
            <option value="success">正常成功</option>
            <option value="mixed">混合：成功、采集中、503、规格缺失</option>
            <option value="collecting">两轮采集后成功</option>
            <option value="exhausted">持续采集中</option>
            <option value="timeout">容量超时</option>
            <option value="profile_error">画像结构异常</option>
            <option value="malformed">容量结构异常</option>
            <option value="incomplete">推荐磁盘缺失</option>
          </select></label
        >
        <p class="muted">
          技术重试间隔按基础间隔 ×
          次数递增；技术重试独立计数，实际请求可能超过六次。
        </p>
        <div class="button-row">
          <button type="button" @click="emit('close')">取消</button
          ><button class="primary" type="submit">应用到新评估</button>
        </div>
      </form>
    </section>
  </div>
</template>
