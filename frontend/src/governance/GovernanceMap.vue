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
  <div class="wb-page wb-map-page">
    <section class="wb-map-summary">
      <div>
        <p class="wb-map-kicker">GOVERNANCE LANDSCAPE</p>
        <h1>系统总览</h1>
        <p>
          从用户、平台与职能三个视角查看系统全景，快速定位容量治理覆盖范围。
        </p>
      </div>
      <div class="wb-map-summary-stats">
        <span
          ><b>{{ systemCount }}</b> 系统</span
        >
        <span
          ><b>{{ signalCount }}</b> 待治理信号</span
        >
        <span><b>3</b> 治理视角</span>
      </div>
    </section>

    <section class="wb-governance-map" aria-label="系统总览">
      <section v-for="row in mapRows" :key="row.code" class="wb-map-lane">
        <aside class="wb-map-axis">
          <span class="wb-map-axis-icon" aria-hidden="true">
            <svg v-if="row.code === 'USER VIEW'" viewBox="0 0 24 24">
              <path d="M12 4v5M12 15v5M5 12h5M14 12h5" />
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="4" r="2" />
              <circle cx="12" cy="20" r="2" />
              <circle cx="4" cy="12" r="2" />
              <circle cx="20" cy="12" r="2" />
            </svg>
            <svg v-else-if="row.code === 'PLATFORM VIEW'" viewBox="0 0 24 24">
              <path d="M4 5h16v5H4zM4 14h16v5H4zM8 7.5h.01M8 16.5h.01" />
            </svg>
            <svg v-else viewBox="0 0 24 24">
              <path d="M8 5h12M8 12h12M8 19h12M3 5h1M3 12h1M3 19h1" />
            </svg>
          </span>
          <b>{{ row.label }}</b>
          <small>{{ row.code }}</small>
        </aside>
        <div
          class="wb-map-group-grid"
          :style="{ '--map-columns': row.groups.length }"
        >
          <section
            v-for="group in row.groups"
            :key="group.name"
            class="wb-map-group"
          >
            <h2>{{ group.name }}</h2>
            <div class="wb-map-system-grid">
              <button
                v-for="[name, count] in group.items"
                :key="name"
                class="wb-map-system"
                @click="emit('openSystem', systemByName(name).id)"
              >
                <span>{{ name }}</span>
                <em v-if="count">{{ count }}</em>
              </button>
            </div>
          </section>
        </div>
      </section>
    </section>
  </div>
</template>
