<template>
  <article class="mr-detail">
    <!-- 集群概况：标题 / 状态归属 / 当前集群资源 合并为一块 -->
    <header class="mr-hero">
      <div class="mr-hero__left">
        <div class="mr-detail__title">
          <span class="mr-detail__kicker">{{ entry.group }} · 集群日报</span>
          <h2>{{ item.参照集群 || '未命名集群' }}</h2>
        </div>
      </div>

      <div class="mr-hero__right">
        <div class="mr-detail__chips">
          <span v-if="item.集群使用率标识" class="mr-status" :class="`is-${entry.tone}`">
            <i></i>{{ item.集群使用率标识 }}
          </span>
          <span v-if="item.集群组名" class="mr-chip">
            <em>集群组名</em>{{ item.集群组名 }}
          </span>
          <span v-for="(n, name) in sameCity" :key="name" class="mr-chip">
            <em>同城集群</em>{{ name }}<i>·</i>{{ n }} 台
          </span>
          <span class="mr-chip">
            <em>巡检节点</em>{{ inspections.length }} 个
          </span>
        </div>

        <div class="mr-hero__res">
          <span class="mr-hero__res-label">当前集群资源</span>
          <div class="mr-res">
            <div v-for="cell in resourceCells" :key="cell.key" class="mr-res__cell">
              <em>{{ cell.label }}</em>
              <b>{{ cell.value }}<i v-if="cell.unit">{{ cell.unit }}</i></b>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- 参照集群巡检数据：节点卡片 + 三列水位 -->
    <section class="mr-section">
      <h3 class="mr-section__title">
        参照集群巡检数据
        <span>{{ inspections.length }} 个节点 · 悬浮查看完整统计项</span>
      </h3>
      <div v-if="inspections.length" class="mr-nodes">
        <div v-for="row in visibleInspections" :key="row.ip" class="mr-node">
          <header class="mr-node__head">
            <span class="mr-node__ip">{{ row.ip }}</span>
            <span class="mr-node__tag">参照节点</span>
          </header>
          <div class="mr-node__metrics">
            <div
              v-for="m in metricsOfRow(row)"
              :key="m.key"
              class="mr-metric"
              :title="m.title"
            >
              <div class="mr-metric__top">
                <span class="mr-metric__label">{{ m.label }}</span>
                <b class="mr-metric__value" :class="`is-${m.level}`">
                  {{ m.value }}<i v-if="m.value !== '—'">{{ m.unit }}</i>
                </b>
              </div>
              <div class="mr-meter">
                <span
                  class="mr-meter__fill"
                  :class="`is-${m.level}`"
                  :style="{ width: m.width }"
                ></span>
                <span
                  v-if="m.peakPos !== null"
                  class="mr-meter__peak"
                  :style="{ left: m.peakPos }"
                ></span>
              </div>
              <div class="mr-metric__sub">{{ m.sub }}</div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="mr-blank">暂无参照集群巡检数据</div>
      <button
        v-if="hasMoreNodes"
        class="mr-nodes-toggle"
        type="button"
        @click="nodesExpanded = !nodesExpanded"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" :class="{ 'is-up': nodesExpanded }">
          <path d="M4 6.4L8 10.4l4-4" />
        </svg>
        {{ nodesExpanded ? '收起节点' : `展开其余 ${hiddenNodeCount} 个节点` }}
      </button>
    </section>

    <!-- 本地集群信息 -->
    <section class="mr-section">
      <h3 class="mr-section__title">
        本地集群信息
        <span>{{ hosts.length }} 台主机</span>
      </h3>
      <div class="mr-table-wrap">
        <table class="mr-table">
          <thead>
            <tr>
              <th>主机名</th>
              <th>IP</th>
              <th>组件</th>
              <th>类型</th>
              <th class="is-num">CPU</th>
              <th class="is-num">内存</th>
              <th class="is-num">磁盘</th>
              <th>机房</th>
              <th>操作系统</th>
              <th>SN</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(h, i) in hosts" :key="h.hostname || i">
              <td class="is-strong">{{ h.hostname || '—' }}</td>
              <td class="is-mono">{{ h.ip || '—' }}</td>
              <td>{{ h.component || '—' }}</td>
              <td>
                <span class="mr-type" :class="h.mtype === 'v' ? 'is-vm' : 'is-pm'">
                  {{ h.mtype === 'v' ? '虚拟' : '物理' }}
                </span>
              </td>
              <td class="is-num">{{ fmt(h.cpu) }}<i>核</i></td>
              <td class="is-num">{{ fmt(h.memory) }}<i>G</i></td>
              <td class="is-num">{{ fmt(h.disk) }}<i>G</i></td>
              <td>{{ h.idc || '—' }}</td>
              <td class="is-muted is-ellipsis" :title="h.os">{{ h.os || '—' }}</td>
              <td class="is-mono is-muted">{{ h.sn || '—' }}</td>
            </tr>
            <tr v-if="!hosts.length">
              <td colspan="10" class="mr-table__empty">暂无主机明细</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </article>
</template>

<script>
import { inspectionsOf } from './api'

const RES_META = [
  { key: 'Total', label: '主机总数', unit: '台' },
  { key: 'cpu', label: 'CPU 总核数', unit: '核' },
  { key: 'memory', label: '内存总量', unit: 'G' },
  { key: 'disk', label: '磁盘总量', unit: 'G' },
  { key: '物理机', label: '物理机', unit: '台' },
  { key: '虚拟机', label: '虚拟机', unit: '台' }
]

const COLLAPSED_NODE_LIMIT = 4

export default {
  name: 'DailyClusterReport',
  props: {
    entry: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      nodesExpanded: false
    }
  },
  watch: {
    'entry.uid'() {
      this.nodesExpanded = false
    }
  },
  computed: {
    item() {
      return this.entry.item || {}
    },
    hosts() {
      return this.entry.hosts || []
    },
    sameCity() {
      const map = this.item.同城集群
      return map && typeof map === 'object' ? map : {}
    },
    inspections() {
      return inspectionsOf(this.item)
    },
    hasMoreNodes() {
      return this.inspections.length > COLLAPSED_NODE_LIMIT
    },
    hiddenNodeCount() {
      return Math.max(0, this.inspections.length - COLLAPSED_NODE_LIMIT)
    },
    visibleInspections() {
      if (this.nodesExpanded || !this.hasMoreNodes) return this.inspections
      return this.inspections.slice(0, COLLAPSED_NODE_LIMIT)
    },
    resourceCells() {
      const res = this.item.当前集群资源 || {}
      return RES_META.filter((m) => res[m.key] !== undefined && res[m.key] !== null).map((m) => ({
        ...m,
        value: this.fmt(res[m.key])
      }))
    }
  },
  methods: {
    fmt(v) {
      if (v === null || v === undefined || v === '') return '—'
      const n = Number(v)
      if (!isFinite(n)) return String(v)
      return n.toLocaleString('zh-CN')
    },
    fmtMetric(v) {
      if (v === null || v === undefined || v === '') return '—'
      const n = Number(v)
      if (!isFinite(n)) return String(v)
      return String(Number(n.toFixed(2)))
    },
    levelOf(value) {
      const n = Number(value)
      if (!isFinite(n)) return 'flat'
      if (n >= 80) return 'high'
      if (n >= 60) return 'mid'
      return 'low'
    },
    barWidth(value) {
      const n = Number(value)
      if (!isFinite(n)) return '0%'
      return `${Math.max(0, Math.min(100, n))}%`
    },
    /** 把接口返回的全部统计项拼成悬浮提示 */
    inspectTitle(metric) {
      if (!metric || typeof metric !== 'object') return ''
      const labels = {
        avg: '均值',
        min: '最小',
        max: '最大',
        p97: 'P97',
        p99: 'P99',
        usage: '使用率',
        AvailableSize: '可用容量',
        TotalSize: '总容量'
      }
      const parts = Object.keys(metric)
        .filter((k) => k !== 'code' && metric[k] !== null && metric[k] !== undefined && metric[k] !== '')
        .map((k) => `${labels[k] || k} ${metric[k]}`)
      if (metric.code !== undefined) parts.push(`标识 code ${metric.code}`)
      return parts.join(' · ')
    },
    metricsOfRow(row) {
      const list = []
      if (row.cpu) {
        const max = Number(row.cpu.max)
        list.push({
          key: 'cpu',
          label: 'CPU 使用率',
          value: this.fmtMetric(row.cpu.avg),
          unit: '%',
          level: this.levelOf(row.cpu.avg),
          width: this.barWidth(row.cpu.avg),
          peakPos: isFinite(max) ? this.barWidth(max) : null,
          sub: `峰值 ${this.fmtMetric(row.cpu.max)}% · P99 ${this.fmtMetric(row.cpu.p99)}% · P97 ${this.fmtMetric(row.cpu.p97)}% · 最小 ${this.fmtMetric(row.cpu.min)}%`,
          title: this.inspectTitle(row.cpu)
        })
      }
      if (row.memory) {
        const max = Number(row.memory.max)
        list.push({
          key: 'memory',
          label: '内存使用率',
          value: this.fmtMetric(row.memory.avg),
          unit: '%',
          level: this.levelOf(row.memory.avg),
          width: this.barWidth(row.memory.avg),
          peakPos: isFinite(max) ? this.barWidth(max) : null,
          sub: `峰值 ${this.fmtMetric(row.memory.max)}% · P99 ${this.fmtMetric(row.memory.p99)}% · 最小 ${this.fmtMetric(row.memory.min)}%`,
          title: this.inspectTitle(row.memory)
        })
      }
      if (row.storage) {
        list.push({
          key: 'storage',
          label: '存储使用率',
          value: this.fmtMetric(row.storage.usage),
          unit: '%',
          level: this.levelOf(row.storage.usage),
          width: this.barWidth(row.storage.usage),
          peakPos: null,
          sub: `可用 ${this.fmtMetric(row.storage.AvailableSize)}G / 总量 ${this.fmtMetric(row.storage.TotalSize)}G`,
          title: this.inspectTitle(row.storage)
        })
      }
      return list
    }
  }
}
</script>

<style lang="scss" scoped>
.mr-detail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

/* ---------- 集群概况（标题 + 状态归属 + 当前资源） ---------- */
.mr-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 22px;
  padding: 11px 14px;
  border: 1px solid #dcebef;
  border-radius: 14px;
  background: linear-gradient(135deg, #f8fcfd 0%, #ffffff 62%);
}

.mr-hero__left {
  flex: 0 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.mr-hero__right {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 7px;
}

.mr-hero__res {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 6px 10px;
}

.mr-hero__res-label {
  flex: none;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #7d97a6;
  white-space: nowrap;
}

.mr-detail__title {
  min-width: 0;
  flex: none;
}

.mr-detail__kicker {
  display: block;
  margin-bottom: 2px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: #7d97a6;
  text-transform: uppercase;
}

.mr-detail__title h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--mr-ink, #10202c);
  word-break: break-all;
}

.mr-detail__chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.mr-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 22px;
  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;

  i {
    flex: none;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }

  &.is-danger {
    color: #b3392b;
    background: #fdf1ef;
    border-color: #f3d2cc;
  }

  &.is-warn {
    color: #a05f12;
    background: #fff6e8;
    border-color: #f1ddb9;
  }

  &.is-ok {
    color: #1c7a5c;
    background: #eaf7f1;
    border-color: #c8e6d8;
  }

  &.is-neutral {
    color: #52616f;
    background: #f4f7fa;
    border-color: #e1e8ef;
  }
}

.mr-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  height: 21px;
  padding: 0 8px;
  border: 1px solid var(--mr-line, #e4ebf1);
  border-radius: 7px;
  background: #fff;
  font-size: 11px;
  color: #475569;

  em {
    font-style: normal;
    font-size: 10.5px;
    color: #94a3b8;
  }

  i {
    font-style: normal;
    color: #cbd5e1;
  }
}

/* ---------- 当前集群资源：紧凑胶囊，标签与数值紧贴 ---------- */
.mr-res {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 5px 6px;
  min-width: 0;
}

.mr-res__cell {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 4px 9px;
  border: 1px solid #e3eff3;
  border-radius: 8px;
  background: #fff;
  white-space: nowrap;

  em {
    font-style: normal;
    font-size: 10px;
    color: #8aa1b0;
  }

  b {
    display: inline-flex;
    align-items: baseline;
    gap: 1px;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--mr-ink, #10202c);
    font-variant-numeric: tabular-nums;

    i {
      font-style: normal;
      font-size: 9.5px;
      font-weight: 400;
      color: #94a3b8;
    }
  }
}

/* ---------- 区块 ---------- */
.mr-section__title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0 0 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: #2f4353;

  span {
    font-size: 11px;
    font-weight: 400;
    color: #94a3b8;
  }
}

/* ---------- 巡检节点卡片 ---------- */
.mr-nodes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

/* 奇数个节点时最后一张铺满整行，避免右侧留白 */
.mr-node:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}

.mr-nodes-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  margin: 8px auto 0;
  padding: 0 14px;
  border: 1px solid #dce4ec;
  border-radius: 999px;
  background: #fff;
  color: #5c7385;
  font-size: 11.5px;
  cursor: pointer;
  transition: all 0.18s ease;

  svg {
    width: 12px;
    height: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform 0.2s ease;

    &.is-up {
      transform: rotate(180deg);
    }
  }

  &:hover {
    border-color: #b9d6de;
    background: #f4f9fa;
    color: #0b6f8e;
  }
}

.mr-node {
  min-width: 0;
  padding: 9px 12px 10px;
  border: 1px solid var(--mr-line, #e4ebf1);
  border-radius: 12px;
  background: #fff;
}

.mr-node__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 7px;
  padding-bottom: 6px;
  border-bottom: 1px dashed #edf2f6;
}

.mr-node__ip {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  font-weight: 600;
  color: #10202c;
}

.mr-node__tag {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  background: #eef5f7;
  font-size: 10.5px;
  color: #5c7c8a;
}

.mr-node__metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px 16px;
}

.mr-metric {
  min-width: 0;
}

.mr-metric__top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.mr-metric__label {
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
}

.mr-metric__value {
  font-size: 14px;
  font-weight: 600;
  color: #10202c;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;

  i {
    margin-left: 1px;
    font-style: normal;
    font-size: 10px;
    font-weight: 400;
    color: #94a3b8;
  }

  &.is-high {
    color: #b3392b;
  }

  &.is-mid {
    color: #a05f12;
  }
}

.mr-meter {
  position: relative;
  height: 4px;
  margin: 4px 0 3px;
  border-radius: 999px;
  background: #eef2f6;
  overflow: visible;

  &__fill {
    display: block;
    height: 100%;
    min-width: 2px;
    border-radius: 999px;
    background: linear-gradient(90deg, #4aa8c4, #0b6f8e);
    transition: width 0.4s ease;

    &.is-mid {
      background: linear-gradient(90deg, #e8b765, #c98a2e);
    }

    &.is-high {
      background: linear-gradient(90deg, #e58c82, #c9544a);
    }
  }

  &__peak {
    position: absolute;
    top: -2px;
    width: 2px;
    height: 8px;
    border-radius: 1px;
    background: #7b8da0;
    transform: translateX(-1px);
  }
}

.mr-metric__sub {
  font-size: 9.5px;
  line-height: 1.45;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.mr-blank {
  padding: 16px 0;
  border: 1px dashed var(--mr-line, #e4ebf1);
  border-radius: 12px;
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
  background: #fff;
}

/* ---------- 主机表格 ---------- */
.mr-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--mr-line, #e4ebf1);
  border-radius: 12px;
  background: #fff;
}

.mr-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 11.5px;
  color: #475569;

  th {
    padding: 6px 10px;
    background: #f5f9fb;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.03em;
    color: #7d97a6;
    text-align: left;
    white-space: nowrap;
    border-bottom: 1px solid var(--mr-line, #e4ebf1);
  }

  td {
    padding: 6px 10px;
    white-space: nowrap;
    border-bottom: 1px solid #f0f4f8;
  }

  tbody tr:nth-child(even) td {
    background: #fbfdfe;
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  tbody tr:hover td {
    background: #f3f9fa;
  }

  .is-num {
    text-align: right;
    font-variant-numeric: tabular-nums;

    i {
      margin-left: 2px;
      font-style: normal;
      font-size: 10px;
      color: #a9b6c5;
    }
  }

  .is-strong {
    font-weight: 500;
    color: #10202c;
  }

  .is-mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11px;
  }

  .is-muted {
    color: #94a3b8;
  }

  .is-ellipsis {
    max-width: 210px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__empty {
    padding: 16px 0;
    text-align: center;
    color: #94a3b8;
  }
}

.mr-type {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 19px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 10.5px;

  &.is-pm {
    background: #e9f4f6;
    color: #0b6f8e;
  }

  &.is-vm {
    background: #f4efff;
    color: #6d4bd8;
  }
}

@media (max-width: 960px) {
  .mr-nodes {
    grid-template-columns: 1fr;
  }

  .mr-detail__chips {
    justify-content: flex-start;
  }

  .mr-hero {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .mr-hero__right {
    align-items: flex-start;
  }

  .mr-hero__res {
    justify-content: flex-start;
  }

  .mr-res {
    justify-content: flex-start;
  }

  .mr-node__metrics {
    grid-template-columns: 1fr;
    gap: 7px;
  }
}
</style>
