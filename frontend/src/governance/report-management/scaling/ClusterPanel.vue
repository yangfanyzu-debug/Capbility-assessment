<template>
  <div class="cp">
    <!-- 元信息 -->
    <div class="cp-chips">
      <span
        v-if="item.集群使用率标识"
        class="cp-status"
        :class="usageTone"
        :title="`集群使用率标识：${item.集群使用率标识}`"
      >
        <i></i>{{ item.集群使用率标识 }}
      </span>
      <span v-if="item.集群组名" class="cp-chip">
        <em>集群组名</em>{{ item.集群组名 }}
      </span>
      <span v-for="(n, name) in sameCity" :key="name" class="cp-chip">
        <em>同城集群</em>{{ name }}<i>·</i>{{ n }} 台
      </span>
      <button class="cp-data-btn" type="button" :disabled="!hasSeries" @click="$emit('open-data')">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 12.5V9m4 3.5V6m4 6.5V3.5m4 9V8" />
        </svg>
        查看数据
      </button>
    </div>

    <!-- 当前集群资源 / 推荐规格 / 算法 —— 同一行 -->
    <div class="cp-brief">
      <div class="cp-seg">
        <h4>当前集群资源</h4>
        <div class="cp-kv">
          <span v-for="(value, key) in res" :key="key" class="cp-kv__item">
            <em>{{ key }}</em>
            <b>{{ fmt(value) }}<i v-if="unitOf(key)">{{ unitOf(key) }}</i></b>
          </span>
        </div>
      </div>

      <div class="cp-seg is-spec">
        <h4>推荐规格</h4>
        <div class="cp-kv is-spec">
          <span v-for="(value, key) in spec" :key="key" class="cp-kv__item">
            <em>{{ key }}</em>
            <b>{{ value === null || value === undefined || value === '' ? '—' : value }}</b>
          </span>
        </div>
      </div>

      <div class="cp-seg is-algo">
        <h4>算法</h4>
        <div class="cp-algos">
          <div
            v-for="a in algos"
            :key="a.metric"
            class="cp-algo"
            :title="a.metric + ' 建议值：' + a.formula"
          >
            <div class="cp-algo__head">
              <span class="cp-algo__name">{{ a.metric }}</span>
              <span class="cp-algo__growth" :class="a.tone">{{ a.growthText }}</span>
            </div>
            <div class="cp-algo__value">
              {{ a.result }}<i v-if="a.unit">{{ a.unit }}</i>
            </div>
            <div class="cp-algo__meta">
              <span>阈值 {{ a.threshold }}</span>
              <span>浮动比 {{ a.floatRatio }}</span>
            </div>
          </div>
          <div v-if="!algos.length" class="cp-algo is-empty">暂无算法结果</div>
        </div>
      </div>
    </div>

    <!-- 参照集群巡检数据 -->
    <div v-if="inspections.length" class="cp-block">
      <h4 class="cp-block__title">
        参照集群巡检数据
        <span>{{ inspections.length }} 个节点</span>
      </h4>
      <div class="cp-table-wrap">
        <table class="cp-table cp-inspect-table">
          <thead>
            <tr>
              <th>节点 IP</th>
              <th>CPU 使用率</th>
              <th>内存使用率</th>
              <th>存储使用率</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in inspections" :key="row.ip">
              <td class="is-mono is-strong">{{ row.ip }}</td>
              <td>
                <template v-if="row.cpu">
                  <div class="cp-inspect-main">
                    {{ fmtMetric(row.cpu.avg) }}<i>%</i>
                  </div>
                  <div class="cp-inspect-sub" :title="inspectTitle(row.cpu)">
                    峰值 {{ fmtMetric(row.cpu.max) }}% · P99 {{ fmtMetric(row.cpu.p99) }}% · P97 {{ fmtMetric(row.cpu.p97) }}%
                  </div>
                </template>
                <span v-else class="is-muted">—</span>
              </td>
              <td>
                <template v-if="row.memory">
                  <div class="cp-inspect-main">
                    {{ fmtMetric(row.memory.avg) }}<i>%</i>
                  </div>
                  <div class="cp-inspect-sub" :title="inspectTitle(row.memory)">
                    峰值 {{ fmtMetric(row.memory.max) }}% · P99 {{ fmtMetric(row.memory.p99) }}%
                  </div>
                </template>
                <span v-else class="is-muted">—</span>
              </td>
              <td>
                <template v-if="row.storage">
                  <div class="cp-inspect-main">
                    {{ fmtMetric(row.storage.usage) }}<i>%</i>
                  </div>
                  <div class="cp-inspect-sub" :title="inspectTitle(row.storage)">
                    可用 {{ fmtMetric(row.storage.AvailableSize) }}G / 总量 {{ fmtMetric(row.storage.TotalSize) }}G
                  </div>
                </template>
                <span v-else class="is-muted">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 本地集群信息 -->
    <div class="cp-block">
      <h4 class="cp-block__title">
        本地集群信息
        <span>{{ hosts.length }} 台主机</span>
      </h4>
      <div class="cp-table-wrap">
        <table class="cp-table">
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
              <th>网络域</th>
              <th>操作系统</th>
              <th>SN</th>
              <th>VIP</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(h, i) in hosts" :key="h.hostname || i">
              <td class="is-strong">{{ h.hostname }}</td>
              <td class="is-mono">{{ h.ip }}</td>
              <td>{{ h.component }}</td>
              <td>
                <span class="cp-type" :class="h.mtype === 'v' ? 'is-vm' : 'is-pm'">
                  {{ h.mtype === 'v' ? '虚拟' : '物理' }}
                </span>
              </td>
              <td class="is-num">{{ fmt(h.cpu) }}<i>核</i></td>
              <td class="is-num">{{ fmt(h.memory) }}<i>G</i></td>
              <td class="is-num">{{ fmt(h.disk) }}<i>G</i></td>
              <td>{{ h.idc || '—' }}</td>
              <td class="is-muted is-ellipsis" :title="h.net_zone_code">{{ h.net_zone_code || '—' }}</td>
              <td class="is-muted is-ellipsis" :title="h.os">{{ h.os || '—' }}</td>
              <td class="is-mono is-muted">{{ h.sn || '—' }}</td>
              <td class="is-mono">{{ h.vip || '—' }}</td>
            </tr>
            <tr v-if="!hosts.length">
              <td colspan="12" class="cp-table__empty">暂无主机明细</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import { metricsOf } from './api'

/** 算法结果里各指标的单位（键是后端返回的指标名） */
const METRIC_UNIT = {
  CPU使用率: '',
  'Filesystem space available': 'G',
  内存使用率: 'G'
}

/** 当前集群资源里各字段的单位（键是后端返回的字段名） */
const RES_UNIT = {
  Total: '台',
  cpu: '核',
  disk: 'G',
  memory: 'G',
  物理机: '台',
  虚拟机: '台'
}

export default {
  name: 'ClusterPanel',
  props: {
    item: {
      type: Object,
      required: true
    },
    tone: {
      type: String,
      default: '#4f7cff'
    }
  },
  computed: {
    res() {
      return this.item.当前集群资源 || {}
    },
    spec() {
      return this.item.推荐规格 || {}
    },
    hosts() {
      return Array.isArray(this.item.本地集群信息) ? this.item.本地集群信息 : []
    },
    sameCity() {
      const map = this.item.同城集群
      return map && typeof map === 'object' ? map : {}
    },
    hasSeries() {
      return metricsOf(this.item).length > 0
    },
    algos() {
      const algo = this.item.算法
      if (!algo || typeof algo !== 'object') {
        return []
      }
      return Object.keys(algo).map((metric) => {
        const row = algo[metric] || {}
        const growth = typeof row.增速 === 'number' ? row.增速 : 0
        const parts = this.splitSuggest(row.建议值)
        return {
          metric,
          unit: METRIC_UNIT[metric] || '',
          result: parts.result,
          formula: parts.formula,
          threshold: this.fmt(row.阈值),
          floatRatio: this.fmt(row.浮动比),
          growthText: this.growthText(growth),
          tone: growth > 0.05 ? 'is-up' : growth < -0.05 ? 'is-down' : 'is-flat'
        }
      })
    },
    /** 集群使用率标识的语义配色：异常/超负荷 → 红，预警 → 橙，正常 → 绿 */
    usageTone() {
      const text = String(this.item.集群使用率标识 || '')
      if (!text) return 'is-neutral'
      if (/异常|超负荷|超限|过高|不足|告警|风险/.test(text)) return 'is-danger'
      if (/偏高|预警|关注|接近|紧张/.test(text)) return 'is-warn'
      if (/正常|健康|合理|充足|平稳/.test(text)) return 'is-ok'
      return 'is-neutral'
    },
    /** 参照集群巡检数据：按节点 IP 展开为数组，便于表格渲染 */
    inspections() {
      const raw = this.item.参照集群巡检数据
      if (!raw || typeof raw !== 'object') return []
      return Object.keys(raw).map((ip) => {
        const data = raw[ip] || {}
        return {
          ip,
          cpu: data.CPU使用率 || null,
          memory: data.内存使用率 || null,
          storage: data.存储使用率 || null
        }
      })
    }
  },
  methods: {
    fmt(v) {
      if (v === null || v === undefined || v === '') {
        return '—'
      }
      const n = Number(v)
      if (!isFinite(n)) {
        return String(v)
      }
      return n.toLocaleString('zh-CN')
    },
    unitOf(key) {
      return RES_UNIT[key] || ''
    },
    /**
     * 建议值形如 "0.51 * 1.19/70 * 100=0.8670000000000001"
     * 拆成「公式」+「结果」，结果只保留两位小数；公式挂在 title 里
     */
    splitSuggest(raw) {
      const text = raw === null || raw === undefined ? '' : String(raw)
      const idx = text.lastIndexOf('=')
      if (idx < 0) {
        return { formula: text, result: text || '—' }
      }
      const value = Number(text.slice(idx + 1))
      return {
        formula: text.slice(0, idx),
        result: isFinite(value) ? value.toFixed(2) : text.slice(idx + 1)
      }
    },
    growthText(growth) {
      const pct = Math.round(Math.abs(growth) * 100)
      if (growth > 0.05) {
        return `↑ ${pct}%`
      }
      if (growth < -0.05) {
        return `↓ ${pct}%`
      }
      return '— 持平'
    },
    /** 巡检指标数值展示：保留两位小数并去掉多余的 0，空值显示 — */
    fmtMetric(v) {
      if (v === null || v === undefined || v === '') return '—'
      const n = Number(v)
      if (!isFinite(n)) return String(v)
      return String(Number(n.toFixed(2)))
    },
    /** 巡检指标悬浮提示：展示接口返回的全部统计项（含最小/最大/P97/P99 等） */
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
    }
  }
}
</script>

<style lang="scss" scoped>
.cp {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ---------- 元信息 ---------- */
.cp-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.cp-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid var(--cb-line, #e8edf5);
  font-size: 12px;
  color: var(--cb-ink-2, #475569);
  max-width: 100%;

  em {
    font-style: normal;
    font-size: 11px;
    color: var(--cb-ink-3, #8b98ad);
    letter-spacing: 0.02em;
  }

  i {
    font-style: normal;
    color: #cbd5e1;
  }
}

.cp-data-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 26px;
  margin-left: 2px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: linear-gradient(135deg, #e6f2f5, #ddeef2);
  color: #0b6f8e;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: box-shadow 0.18s ease, transform 0.18s ease, background 0.18s ease;

  svg {
    width: 13px;
    height: 13px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
  }

  &:hover:not(:disabled) {
    border-color: transparent;
    background: linear-gradient(135deg, #ddeef2, #d2e6eb);
    box-shadow: 0 6px 16px -10px rgba(11, 111, 142, 0.9);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

/* ---------- 资源 / 规格 / 算法：一行三段 ---------- */
.cp-brief {
  display: grid;
  grid-template-columns: minmax(230px, 1fr) minmax(170px, 0.62fr) minmax(340px, 1.5fr);
  align-items: stretch;
  border: 1px solid var(--cb-line, #e8edf5);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  overflow: hidden;
}

.cp-seg {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  padding: 11px 14px 12px;

  & + & {
    border-left: 1px dashed var(--cb-line-2, #eef2f8);
  }

  h4 {
    margin: 0;
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.08em;
    color: var(--cb-ink-3, #8b98ad);
    white-space: nowrap;
  }
}

.cp-kv {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px 10px;
  align-content: start;

  &__item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    em {
      font-style: normal;
      font-size: 10.5px;
      color: #a3aec0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    b {
      display: flex;
      align-items: baseline;
      gap: 2px;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.15;
      color: var(--cb-ink, #0f172a);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;

      i {
        font-style: normal;
        font-size: 10px;
        font-weight: 400;
        color: #a3aec0;
      }
    }
  }
}

.cp-algos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.cp-algo {
  min-width: 0;
  padding: 8px 10px 7px;
  border-radius: 9px;
  background: #f8fafd;
  border: 1px solid #edf4f7;

  &.is-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 64px;
    color: var(--cb-ink-3, #8b98ad);
    font-size: 12px;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  &__name {
    min-width: 0;
    font-size: 10.5px;
    color: #8b98ad;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__growth {
    flex: none;
    padding: 0 6px;
    border-radius: 999px;
    font-size: 10px;
    line-height: 15px;
    font-variant-numeric: tabular-nums;

    &.is-up {
      background: #fff4e5;
      color: #b06a00;
    }

    &.is-down {
      background: #e8f8f1;
      color: #0f7b5a;
    }

    &.is-flat {
      background: #f1f5f9;
      color: #64748b;
    }
  }

  &__value {
    display: flex;
    align-items: baseline;
    gap: 2px;
    margin-top: 5px;
    font-size: 17px;
    font-weight: 600;
    line-height: 1.1;
    color: var(--cb-ink, #0f172a);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    i {
      font-style: normal;
      font-size: 10px;
      font-weight: 400;
      color: #a3aec0;
    }
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 5px;
    font-size: 10px;
    color: #a3aec0;
    white-space: nowrap;
  }
}

@media (max-width: 1180px) {
  .cp-brief {
    grid-template-columns: 1fr;
  }

  .cp-seg + .cp-seg {
    border-left: 0;
    border-top: 1px dashed var(--cb-line-2, #eef2f8);
  }
}

/* ---------- 区块 ---------- */
.cp-block__title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0 0 9px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--cb-ink-2, #475569);

  span {
    font-size: 11px;
    font-weight: 400;
    color: var(--cb-ink-3, #8b98ad);
  }
}

/* ---------- 表格 ---------- */
.cp-table-wrap {
  max-height: 320px;
  overflow: auto;
  border-radius: 12px;
  border: 1px solid var(--cb-line, #e8edf5);
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  overscroll-behavior: contain;

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-thumb {
    background: #dbe4ec;
    border-radius: 999px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #cbd6e6;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-corner {
    background: transparent;
  }
}

.cp-table {
  width: 100%;
  min-width: 1080px;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 12px;
  color: var(--cb-ink-2, #475569);

  th {
    position: sticky;
    top: 0;
    z-index: 2;
    padding: 9px 12px;
    background: #f7fafc;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: var(--cb-ink-3, #8b98ad);
    text-align: left;
    white-space: nowrap;
    border-bottom: 1px solid var(--cb-line, #e8edf5);
  }

  td {
    padding: 9px 12px;
    white-space: nowrap;
    border-bottom: 1px solid var(--cb-line-2, #eef2f8);
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  tbody tr:hover td {
    background: #f6fafb;
  }

  .is-num {
    text-align: right;
    font-variant-numeric: tabular-nums;

    i {
      margin-left: 2px;
      font-style: normal;
      font-size: 10.5px;
      color: #b6c0d0;
    }
  }

  .is-strong {
    font-weight: 500;
    color: var(--cb-ink, #0f172a);
  }

  .is-mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11.5px;
  }

  .is-muted {
    color: var(--cb-ink-3, #8b98ad);
  }

  .is-ellipsis {
    max-width: 190px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__empty {
    padding: 28px 0;
    text-align: center;
    color: var(--cb-ink-3, #8b98ad);
  }
}

.cp-type {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 11px;

  &.is-pm {
    background: #e9f4f6;
    color: #0b6f8e;
  }

  &.is-vm {
    background: #f4efff;
    color: #6d4bd8;
  }
}

/* ---------- 集群使用率标识 ---------- */
.cp-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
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

/* ---------- 参照集群巡检数据 ---------- */
.cp-inspect-table {
  min-width: 760px;

  td {
    vertical-align: top;
    white-space: normal;
  }
}

.cp-inspect-main {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--cb-ink, #0f172a);
  font-variant-numeric: tabular-nums;

  i {
    font-style: normal;
    font-size: 10px;
    font-weight: 400;
    color: #a3aec0;
  }
}

.cp-inspect-sub {
  margin-top: 4px;
  font-size: 10.5px;
  line-height: 1.45;
  color: #8b98ad;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
