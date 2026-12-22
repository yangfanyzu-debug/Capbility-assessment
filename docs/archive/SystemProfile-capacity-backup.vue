<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  capacityLabel,
  clusterMetrics,
  managedSystems,
  profileForSystem,
  systemById,
  systemDetails,
  type Cluster,
  type Component,
  type ServerMetric,
} from "./model";

const props = defineProps<{ systemId: string; focusCluster: string }>();
const emit = defineEmits<{ selectSystem: [id: string] }>();
const system = computed(() => systemById(props.systemId));
const profile = computed(() => profileForSystem(system.value));
const selectedName = ref("");
const selectedServer = ref<ServerMetric | null>(null);

watch(
  () => [props.systemId, props.focusCluster],
  () => {
    selectedName.value =
      props.focusCluster ||
      profile.value.components[0]?.clusters[0]?.name ||
      "";
    selectedServer.value = null;
  },
  { immediate: true },
);

const selected = computed<{ component: Component; cluster: Cluster }>(() => {
  for (const component of profile.value.components) {
    const cluster = component.clusters.find(
      (item) => item.name === selectedName.value,
    );
    if (cluster) return { component, cluster };
  }
  return {
    component: profile.value.components[0],
    cluster: profile.value.components[0].clusters[0],
  };
});
const metrics = computed(() =>
  clusterMetrics(
    selected.value.cluster,
    selected.value.component.name,
    system.value.id,
  ),
);
const counts = computed(() => ({
  low: metrics.value.filter((item) => item.state === "low").length,
  normal: metrics.value.filter((item) => item.state === "normal").length,
  high: metrics.value.filter((item) => item.state === "high").length,
}));
const clusterCount = computed(() =>
  profile.value.components.reduce((sum, item) => sum + item.clusters.length, 0),
);
const serverCount = computed(() =>
  profile.value.components.reduce(
    (sum, item) =>
      sum +
      item.clusters.reduce(
        (count, cluster) => count + cluster.servers.length,
        0,
      ),
    0,
  ),
);
const spread = computed(() =>
  Number(
    (
      Math.max(...metrics.value.map((item) => item.focusValue)) -
      Math.min(...metrics.value.map((item) => item.focusValue))
    ).toFixed(1),
  ),
);
const primaryDetail = computed(() => {
  const detail = systemDetails[system.value.id];
  return detail?.nodes.some(([host]) =>
    selected.value.cluster.servers.includes(host),
  )
    ? detail
    : null;
});
const cause = computed(
  () =>
    primaryDetail.value?.cause ||
    (counts.value.high
      ? "集群存在高水位服务器"
      : counts.value.low > metrics.value.length / 2
        ? "集群整体使用率偏低"
        : "集群水位整体稳定"),
);
const explanation = computed(
  () =>
    primaryDetail.value?.body ||
    `${selected.value.cluster.name} 共 ${metrics.value.length} 台服务器，最高 ${Math.max(...metrics.value.map((item) => item.focusValue))}%，最低 ${Math.min(...metrics.value.map((item) => item.focusValue))}%，极差 ${spread.value}%。`,
);
const decision = computed(
  () =>
    primaryDetail.value?.decision ||
    (counts.value.high
      ? "先定位高位服务器的业务负载与数据分布，再决定重平衡或扩容。"
      : counts.value.low
        ? "按灰度方式缩减规格或节点，覆盖完整观察周期后再调整。"
        : "维持当前规格并定期复核。"),
);

function trendPoints(metric: ServerMetric): string {
  const values = Array.from({ length: 30 }, (_, index) => {
    const base = metric.focusValue * (0.65 + index / 80);
    return Math.min(
      98,
      Math.max(4, base + Math.sin(index * 1.7 + metric.server.length) * 5),
    );
  });
  return values
    .map((value, index) => `${20 + index * 20},${160 - value * 1.35}`)
    .join(" ");
}
</script>

<template>
  <div class="wb-page">
    <section class="wb-card wb-profile-toolbar">
      <label
        >选择系统<select
          :value="system.id"
          aria-label="切换系统画像"
          @change="
            emit('selectSystem', ($event.target as HTMLSelectElement).value)
          "
        >
          <option :value="system.id">{{ system.name }}</option>
          <option
            v-for="item in managedSystems.filter(
              (entry) => entry.id !== system.id,
            )"
            :key="item.id"
            :value="item.id"
          >
            {{ item.name }}
          </option>
        </select></label
      >
      <div class="wb-stat-line">
        <span
          ><b>{{ profile.components.length }}</b> 组件</span
        ><span
          ><b>{{ clusterCount }}</b> 集群</span
        ><span
          ><b>{{ serverCount }}</b> 服务器</span
        >
      </div>
    </section>
    <section class="wb-card wb-topology">
      <div class="wb-section-head">
        <div>
          <h2>系统资源结构</h2>
          <p>沿系统、组件、集群逐层查看资源归属；选择集群可查看服务器明细</p>
        </div>
        <span>演示画像</span>
      </div>
      <div class="wb-topology-grid">
        <div class="wb-topology-system">
          <b>{{ system.code }}</b
          ><strong>{{ system.name }}</strong
          ><small>{{ system.domain }}</small>
        </div>
        <div class="wb-topology-components">
          <section
            v-for="component in profile.components"
            :key="component.name"
            class="wb-component-lane"
          >
            <div class="wb-component-node">
              <strong>{{ component.name }}</strong
              ><small>{{ component.role }}</small
              ><em>{{ component.clusters.length }} 集群</em>
            </div>
            <div class="wb-cluster-list">
              <button
                v-for="cluster in component.clusters"
                :key="cluster.name"
                :class="{ active: selected.cluster.name === cluster.name }"
                @click="selectedName = cluster.name"
              >
                <strong>{{ cluster.name }}</strong
                ><small>{{ cluster.summary }}</small>
              </button>
            </div>
          </section>
        </div>
      </div>
    </section>
    <section class="wb-card wb-server-panel">
      <div class="wb-section-head">
        <div>
          <span class="wb-kicker">CLUSTER SERVERS</span>
          <h2>{{ selected.cluster.name }}</h2>
          <p>
            {{ selected.component.name }} · {{ selected.component.role }} ·
            点击服务器查看趋势
          </p>
        </div>
        <div class="wb-stat-line">
          <span
            ><b>{{ counts.low }}</b> 低使用率</span
          ><span
            ><b>{{ counts.high }}</b> 高使用率</span
          ><span
            ><b>{{ counts.normal }}</b> 合理</span
          >
        </div>
      </div>
      <div class="wb-table-scroll">
        <table class="wb-server-table">
          <thead>
            <tr>
              <th>服务器</th>
              <th>IP 地址</th>
              <th>角色</th>
              <th>规格</th>
              <th>CPU</th>
              <th>内存</th>
              <th>磁盘</th>
              <th>容量状态</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="metric in metrics"
              :key="metric.server"
              tabindex="0"
              role="button"
              :aria-label="`查看 ${metric.server} 容量趋势`"
              @click="selectedServer = metric"
              @keydown.enter="selectedServer = metric"
            >
              <td>
                <strong>{{ metric.server }}</strong>
              </td>
              <td>
                <code>{{ metric.ip }}</code>
              </td>
              <td>{{ metric.role }}</td>
              <td>{{ metric.spec }}</td>
              <td>{{ metric.cpu }}%</td>
              <td>{{ metric.mem }}%</td>
              <td>{{ metric.disk }}%</td>
              <td>
                <span class="wb-capacity" :class="metric.state">{{
                  capacityLabel(metric.state)
                }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="wb-insight-grid">
        <section>
          <div class="wb-section-head">
            <div>
              <h3>集群节点分布</h3>
              <p>
                {{
                  selected.component.name === "GreatDB" ? "磁盘" : "CPU"
                }}
                水位 · 极差 {{ spread }}%
              </p>
            </div>
          </div>
          <div
            v-for="metric in metrics"
            :key="metric.server"
            class="wb-node-bar"
          >
            <span>{{ metric.server }}</span
            ><i
              ><em
                :class="metric.state"
                :style="{ width: `${metric.focusValue}%` }"
              ></em></i
            ><b>{{ metric.focusValue }}%</b>
          </div>
        </section>
        <section class="wb-attribution">
          <span class="wb-kicker">CLUSTER ATTRIBUTION</span>
          <h3>{{ cause }}</h3>
          <p>{{ explanation }}</p>
          <div>
            <strong>建议方案</strong>
            <p>{{ decision }}</p>
          </div>
        </section>
      </div>
    </section>

    <div
      v-if="selectedServer"
      class="wb-modal-backdrop"
      @click.self="selectedServer = null"
    >
      <section
        class="wb-modal wb-modal-wide"
        role="dialog"
        aria-modal="true"
        :aria-label="`${selectedServer.server} 容量趋势`"
      >
        <button
          class="wb-modal-close"
          aria-label="关闭"
          @click="selectedServer = null"
        >
          ×</button
        ><span class="wb-kicker">服务器容量趋势 · 演示数据</span>
        <h2>{{ selectedServer.server }}</h2>
        <p>
          {{ selected.cluster.name }} · {{ selectedServer.ip }} ·
          {{ selectedServer.spec }}
        </p>
        <div class="wb-verify-grid">
          <div>
            <small>CPU</small><b>{{ selectedServer.cpu }}%</b>
          </div>
          <div>
            <small>内存</small><b>{{ selectedServer.mem }}%</b>
          </div>
          <div>
            <small>磁盘</small><b>{{ selectedServer.disk }}%</b>
          </div>
          <div>
            <small>状态</small><b>{{ capacityLabel(selectedServer.state) }}</b>
          </div>
        </div>
        <svg
          class="wb-trend-chart"
          viewBox="0 0 640 180"
          role="img"
          :aria-label="`${selectedServer.server} 近 30 日${selectedServer.focus === 'disk' ? '磁盘' : 'CPU'}趋势示意`"
        >
          <line x1="20" x2="620" y1="160" y2="160" stroke="#dce4eb" />
          <line
            x1="20"
            x2="620"
            y1="52"
            y2="52"
            stroke="#edd3c0"
            stroke-dasharray="4 5"
          />
          <polyline
            :points="trendPoints(selectedServer)"
            fill="none"
            stroke="#08758d"
            stroke-width="3"
            stroke-linejoin="round"
          />
        </svg>
        <p class="wb-chart-caption">
          近 30 日趋势示意 · 原页面模拟曲线，非实时采集结果
        </p>
      </section>
    </div>
  </div>
</template>
