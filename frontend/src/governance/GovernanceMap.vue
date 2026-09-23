<script setup lang="ts">
import { computed } from "vue";
import { mapRows, systemByName } from "./model";

const emit = defineEmits<{ openSystem: [id: string] }>();
const systemCount = computed(() =>
  mapRows.reduce(
    (total, row) =>
      total + row.groups.reduce((sum, group) => sum + group.items.length, 0),
    0,
  ),
);
const signalCount = computed(() =>
  mapRows.reduce(
    (total, row) =>
      total +
      row.groups.reduce(
        (sum, group) =>
          sum +
          group.items.reduce((count, [, signals]) => count + (signals || 0), 0),
        0,
      ),
    0,
  ),
);
</script>

<template>
  <div class="wb-page">
    <header class="wb-page-head">
      <div>
        <span class="wb-kicker">GOVERNANCE LANDSCAPE</span>
        <h1>系统总览</h1>
        <p>
          从用户、平台与职能三个视角查看系统全景。选择系统可进入其资源画像。
        </p>
      </div>
      <div class="wb-stat-line">
        <span
          ><b>{{ systemCount }}</b> 系统</span
        ><span
          ><b>{{ signalCount }}</b> 待治理信号</span
        ><span><b>3</b> 治理视角</span>
      </div>
    </header>
    <section
      v-for="row in mapRows"
      :key="row.label"
      class="wb-map-lane wb-card"
    >
      <div class="wb-map-axis">
        <span class="wb-axis-mark">{{ row.label.slice(0, 1) }}</span
        ><strong>{{ row.label }}</strong
        ><small>{{ row.code }}</small>
      </div>
      <div class="wb-map-groups">
        <section
          v-for="group in row.groups"
          :key="group.name"
          class="wb-map-group"
        >
          <h2>{{ group.name }}</h2>
          <div class="wb-map-tiles">
            <button
              v-for="[name, count] in group.items"
              :key="name"
              class="wb-map-tile"
              @click="emit('openSystem', systemByName(name).id)"
            >
              <span>{{ name }}</span
              ><em v-if="count">{{ count }}</em>
            </button>
          </div>
        </section>
      </div>
    </section>
  </div>
</template>
