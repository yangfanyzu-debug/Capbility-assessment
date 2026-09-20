<script setup lang="ts">
import type { Options } from "../types";
const emit = defineEmits<{ close: [] }>();
const options = defineModel<Options>({ required: true });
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
          <span class="eyebrow">TASK SETTINGS</span>
          <h2>评估配置</h2>
        </div>
        <button @click="emit('close')">关闭 ×</button>
      </header>
      <p class="notice">
        配置随新评估保存。运行中的系统复用原配置；模拟测试可使用秒级间隔。
      </p>
      <form @submit.prevent="emit('close')">
        <div class="config-grid">
          <label v-for="field in configFields" :key="field.key"
            >{{ field.label
            }}<input
              v-model.number="options[field.key]"
              type="number"
              required
              :min="field.min"
              :max="field.max"
              step="1"
          /></label>
        </div>
        <label class="scenario-label"
          >模拟场景<select v-model="options.scenario">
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
        <button class="primary" type="submit">使用此配置</button>
      </form>
    </section>
  </div>
</template>
