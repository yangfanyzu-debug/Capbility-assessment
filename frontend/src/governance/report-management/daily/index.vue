<template>
  <div class="mr-page">
    <!-- ================= 查询条：有数据后自动隐藏，可点「切换系统」再次呼出 ================= -->
    <transition name="mr-bar">
      <div v-if="showBar" class="mr-bar">
        <div class="mr-search" :class="{ 'is-warn': error }">
          <svg class="mr-search__icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.4" />
            <path d="M10.4 10.4L13.6 13.6" />
          </svg>
          <input
            ref="searchInput"
            v-model.trim="systemId"
            class="mr-search__input"
            type="text"
            :disabled="loading"
            placeholder="输入系统 ID 生成日报，如 LMP"
            @keyup.enter="handleSearch"
            @keyup.esc="closeSearch"
          />
          <button class="mr-search__btn" type="button" :disabled="loading" @click="handleSearch">
            <span v-if="loading" class="mr-spin"></span>
            {{ loading ? '生成中' : '查询' }}
          </button>
        </div>

        <button
          v-if="hasData && !loading"
          class="mr-cancel"
          type="button"
          @click="closeSearch"
        >
          取消
        </button>

        <div class="mr-bar__meta">
          <span class="mr-bar__period">报告日期 · {{ periodLabel }}</span>
          <span v-if="USE_MOCK" class="mr-bar__mock">示例数据</span>
        </div>
      </div>
    </transition>

    <p v-if="error" class="mr-error">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.2" />
        <path d="M8 5.2v3.4M8 10.9v.1" />
      </svg>
      {{ error }}
    </p>

    <!-- ================= 加载骨架 ================= -->
    <div v-if="loading" class="mr-skeleton">
      <div class="mr-skeleton__cover"></div>
      <div class="mr-skeleton__row">
        <span class="mr-skeleton__badge"></span>
        <span class="mr-skeleton__line"></span>
        <span class="mr-skeleton__line is-short"></span>
      </div>
      <div class="mr-skeleton__row">
        <span class="mr-skeleton__badge"></span>
        <span class="mr-skeleton__line"></span>
        <span class="mr-skeleton__line is-short"></span>
      </div>
    </div>

    <!-- ================= 空态 ================= -->
    <div v-else-if="!hasData" class="mr-empty">
      <span class="mr-empty__art">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2.5" />
          <path d="M8 9h8M8 12.5h8M8 16h4.5" />
        </svg>
      </span>
      <h3>{{ searched ? '该系统暂无可生成的日报数据' : '输入系统 ID 生成容量日报' }}</h3>
      <p>
        {{
          searched
            ? '换个系统 ID 试试，或确认容量管理平台是否已采集该系统的集群数据。'
            : '日报将按组件类型汇总各集群的使用率标识、当前资源、参照集群巡检水位与主机清单。'
        }}
      </p>
    </div>

    <!-- ================= 日报正文 ================= -->
    <div v-else class="mr-report">
      <!-- 报头：左侧指标与环图，右侧仅展示描述文字 -->
      <header class="mr-cover">
        <div class="mr-cover__data">
          <div class="mr-cover__metrics">
            <div class="mr-cover-metric">
              <span class="mr-cover-metric__label">组件类型</span>
              <div class="mr-cover-metric__value">{{ totals.groupCount }}<i>类</i></div>
              <div class="mr-cover-metric__foot" :title="groupNames">{{ groupNames }}</div>
            </div>
            <div class="mr-cover-metric">
              <span class="mr-cover-metric__label">主机规模</span>
              <div class="mr-cover-metric__value">{{ totals.hostTotal }}<i>台</i></div>
              <div class="mr-cover-metric__foot">
                物理 {{ totals.pm }} 台 · 虚拟 {{ totals.vm }} 台
              </div>
            </div>
            <div class="mr-cover-metric">
              <span class="mr-cover-metric__label">资源合计</span>
              <div class="mr-cover-metric__value">{{ fmt(totals.cpu) }}<i>核</i></div>
              <div
                class="mr-cover-metric__foot"
                :title="`内存 ${fmt(totals.memory)} G · 磁盘 ${fmt(totals.disk)} G`"
              >
                内存 {{ fmt(totals.memory) }}G · 磁盘 {{ fmt(totals.disk) }}G
              </div>
            </div>
            <div class="mr-cover-metric" :class="{ 'is-alert': totals.status.danger > 0 }">
              <span class="mr-cover-metric__label">需关注集群</span>
              <div class="mr-cover-metric__value">
                {{ totals.status.danger + totals.status.warn }}<i>个</i>
              </div>
              <div class="mr-cover-metric__foot">
                异常 {{ totals.status.danger }} 个 · 预警 {{ totals.status.warn }} 个
              </div>
            </div>
          </div>

          <div class="mr-cover__ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="46" class="mr-ring__track" />
              <circle
                v-for="seg in ringSegments"
                :key="seg.tone"
                cx="60"
                cy="60"
                r="46"
                class="mr-ring__seg"
                :stroke="seg.color"
                :stroke-dasharray="seg.dash"
                :stroke-dashoffset="seg.offset"
              />
            </svg>
            <div class="mr-cover__ring-center">
              <b>{{ totals.clusterCount }}</b>
              <span>个集群</span>
            </div>
            <div class="mr-legend">
              <span v-for="item in statusLegend" :key="item.tone" class="mr-legend__item">
                <i :style="{ background: item.color }"></i>{{ item.label }}
                <b>{{ item.count }}</b>
              </span>
            </div>
          </div>
        </div>

        <div class="mr-cover__desc">
          <p class="mr-cover__meta">
            <span>系统 <b>{{ queriedSystemId }}</b></span>
            <i></i>
            <span>报告日期 {{ periodLabel }}</span>
            <i></i>
            <span>生成于 {{ generatedAt }}</span>
            <span v-if="USE_MOCK" class="mr-cover__mock">示例数据</span>
          </p>
          <p class="mr-cover__text">
            本报告按组件类型汇总各集群的当前资源、参照集群巡检水位与主机清单，供日常容量巡检参考。
          </p>
          <div class="mr-cover__actions">
            <button class="mr-action" type="button" @click="openSearch">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="7" cy="7" r="4.2" />
                <path d="M10.2 10.2L13.4 13.4" />
              </svg>
              切换系统
            </button>
            <button class="mr-action" type="button" @click="toggleAll">
              <svg v-if="allCollapsed" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 9.6L8 5.6l4 4" />
              </svg>
              <svg v-else viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 6.4L8 10.4l4-4" />
              </svg>
              {{ allCollapsed ? '一键展开' : '一键收起' }}
            </button>
          </div>
        </div>
      </header>

      <!-- 组件分组手风琴：默认仅展开第一个模块 -->
      <div class="mr-groups">
        <section
          v-for="(group, gi) in groups"
          :key="group.key"
          class="mr-group"
          :class="{ 'is-open': group.open }"
        >
          <header class="mr-group__head" @click="toggleGroup(group)">
            <span class="mr-group__badge" :style="badgeStyle(group.key, gi)">{{
              badgeText(group.key)
            }}</span>
            <div class="mr-group__title">
              <h2>{{ group.key }}</h2>
              <p>
                <span>{{ group.clusterCount }} 个集群</span>
                <i></i>
                <span>{{ group.hostTotal }} 台主机</span>
                <i></i>
                <span>{{ statusText(group) }}</span>
              </p>
            </div>

            <div class="mr-tabs" @click.stop>
              <button
                v-for="entry in group.items"
                :key="entry.uid"
                type="button"
                class="mr-tab"
                :class="{ 'is-on': group.activeUid === entry.uid }"
                :title="entry.item.参照集群"
                @click="selectTab(group, entry)"
              >
                <i class="mr-tab__dot" :class="`is-${entry.tone}`"></i>
                <span class="mr-tab__name">{{ entry.item.参照集群 }}</span>
              </button>
            </div>

            <span class="mr-group__chev">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M6.2 4.2L10 8l-3.8 3.8" />
              </svg>
            </span>
          </header>

          <div v-show="group.open" class="mr-group__body">
            <div class="mr-detail-card">
              <cluster-report v-if="activeEntryOf(group)" :entry="activeEntryOf(group)" />
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script>
import ClusterReport from './ClusterReport.vue'
import {
  USE_MOCK,
  getBasicAnalyze,
  pickPayload,
  normalizeReport,
  STATUS_LABELS
} from './api'

const GROUP_TONES = {
  ES: '#4a86e0',
  DORIS: '#7a6cf5',
  HADOOP: '#d9912f',
  MYSQL: '#2b9e8f',
  NGINX: '#379a6c',
  REDIS: '#d46a86',
  JAVA微服务: '#6d7fe0',
  应用: '#3f9dc4'
}
const TONE_FALLBACK = ['#4a86e0', '#7a6cf5', '#d9912f', '#2b9e8f', '#379a6c', '#d46a86', '#3f9dc4']

const STATUS_COLORS = {
  danger: '#c9544a',
  warn: '#d39a3a',
  ok: '#2f9a7c',
  neutral: '#b8c4d0'
}
const RING_CIRCUMFERENCE = 2 * Math.PI * 46

export default {
  name: 'DailyReport',
  components: { ClusterReport },
  data() {
    return {
      USE_MOCK,
      systemId: '',
      queriedSystemId: '',
      loading: false,
      searched: false,
      searchOpen: false,
      error: '',
      generatedAt: '',
      groups: [],
      totals: {
        groupCount: 0,
        clusterCount: 0,
        hostTotal: 0,
        pm: 0,
        vm: 0,
        cpu: 0,
        memory: 0,
        disk: 0,
        status: { danger: 0, warn: 0, ok: 0, neutral: 0 }
      }
    }
  },
  computed: {
    hasData() {
      return this.groups.length > 0
    },
    showBar() {
      return !this.hasData || this.searchOpen
    },
    periodLabel() {
      const now = new Date()
      return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`
    },
    groupNames() {
      return this.groups.map((g) => g.key).join(' / ')
    },
    statusLegend() {
      const s = this.totals.status
      return ['danger', 'warn', 'ok', 'neutral']
        .map((tone) => ({
          tone,
          label: STATUS_LABELS[tone],
          count: s[tone] || 0,
          color: STATUS_COLORS[tone]
        }))
        .filter((item) => item.count > 0)
    },
    ringSegments() {
      const total = this.totals.clusterCount
      if (!total) return []
      const segments = []
      let acc = 0
      this.statusLegend.forEach((item) => {
        const len = (item.count / total) * RING_CIRCUMFERENCE
        segments.push({
          tone: item.tone,
          color: item.color,
          dash: `${len} ${RING_CIRCUMFERENCE - len}`,
          offset: -acc
        })
        acc += len
      })
      return segments
    },
    allCollapsed() {
      return this.groups.length > 0 && this.groups.every((group) => !group.open)
    }
  },
  methods: {
    fmt(v) {
      const n = Number(v)
      if (!isFinite(n)) return '—'
      return n.toLocaleString('zh-CN')
    },
    badgeText(key) {
      return String(key || '').slice(0, 2).toUpperCase()
    },
    toneOf(key, index) {
      return GROUP_TONES[key] || TONE_FALLBACK[index % TONE_FALLBACK.length]
    },
    badgeStyle(key, index) {
      const tone = this.toneOf(key, index)
      return {
        background: `linear-gradient(135deg, ${tone} 0%, ${tone}c4 100%)`
      }
    },
    statusText(group) {
      const count = (tone) => group.items.filter((entry) => entry.tone === tone).length
      const parts = []
      if (count('danger')) parts.push(`异常 ${count('danger')}`)
      if (count('warn')) parts.push(`预警 ${count('warn')}`)
      if (count('ok')) parts.push(`正常 ${count('ok')}`)
      if (count('neutral')) parts.push(`未标识 ${count('neutral')}`)
      return parts.join(' · ') || '暂无标识'
    },
    activeEntryOf(group) {
      return group.items.find((entry) => entry.uid === group.activeUid) || group.items[0] || null
    },
    openSearch() {
      this.searchOpen = true
      this.error = ''
      this.$nextTick(() => {
        const input = this.$refs.searchInput
        if (input && typeof input.focus === 'function') {
          input.focus()
          input.select()
        }
      })
    },
    closeSearch() {
      if (!this.hasData) return
      this.searchOpen = false
      this.error = ''
    },
    toggleGroup(group) {
      group.open = !group.open
    },
    toggleAll() {
      const expand = this.allCollapsed
      this.groups.forEach((group) => {
        group.open = expand
      })
    },
    selectTab(group, entry) {
      group.activeUid = entry.uid
      group.open = true
    },
    async handleSearch() {
      if (this.loading) return
      const systemId = (this.systemId || '').trim()
      if (!systemId) {
        this.error = '请先输入系统 ID 再查询'
        return
      }
      this.loading = true
      this.error = ''
      try {
        const res = await getBasicAnalyze(systemId)
        const { groups, totals } = normalizeReport(pickPayload(res))
        this.groups = groups.map((group, index) => ({
          ...group,
          open: index === 0,
          activeUid: group.items.length ? group.items[0].uid : ''
        }))
        this.totals = totals
        this.queriedSystemId = systemId
        this.searched = true
        this.searchOpen = false
        const now = new Date()
        const pad = (n) => String(n).padStart(2, '0')
        this.generatedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
          now.getHours()
        )}:${pad(now.getMinutes())}`
      } catch {
        this.groups = []
        this.searched = true
        this.error = '查询失败，请稍后重试'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.mr-page {
  --mr-ink: #10202c;
  --mr-line: #e4ebf1;
  --mr-soft: #f5f8fb;

  max-width: 1580px;
  margin: 0 auto;
  padding: 0;
  box-sizing: border-box;
  font-variant-numeric: tabular-nums;
  color: var(--mr-ink);
}

/* ================= 查询条 ================= */
.mr-bar {
  position: sticky;
  top: 0;
  z-index: 6;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  padding: 8px 10px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 30px -26px rgba(15, 23, 42, 0.9);
}

.mr-cancel {
  height: 30px;
  padding: 0 12px;
  border: 1px solid #dce4ec;
  border-radius: 8px;
  background: #fff;
  color: #64748b;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    border-color: #b9d6de;
    background: #f4f9fa;
    color: #0b6f8e;
  }
}

.mr-bar-enter-active,
.mr-bar-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.mr-bar-enter-from,
.mr-bar-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.mr-search {
  display: flex;
  align-items: center;
  flex: 1 1 340px;
  max-width: 520px;
  height: 34px;
  padding: 0 4px 0 11px;
  border: 1px solid #dce4ec;
  border-radius: 10px;
  background: #f4f7fc;
  transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;

  &:focus-within {
    border-color: #a9d1dc;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(11, 111, 142, 0.12);
  }

  &.is-warn {
    border-color: #f6c9c9;
    box-shadow: 0 0 0 3px rgba(224, 104, 104, 0.1);
  }

  &__icon {
    flex: none;
    width: 14px;
    height: 14px;
    margin-right: 8px;
    fill: none;
    stroke: #97a3b6;
    stroke-width: 1.6;
    stroke-linecap: round;
  }

  &__input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    font-size: 13px;
    color: var(--mr-ink);

    &::placeholder {
      color: #a8b3c4;
    }

    &:focus-visible {
      outline: none;
    }

    &:disabled {
      cursor: progress;
    }
  }

  &__btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex: none;
    height: 28px;
    padding: 0 16px;
    border: 0;
    border-radius: 8px;
    background: linear-gradient(135deg, #1490ad 0%, #0b6f8e 100%);
    color: #fff;
    font-size: 12.5px;
    font-weight: 500;
    letter-spacing: 0.02em;
    cursor: pointer;
    transition: filter 0.18s ease, transform 0.18s ease, opacity 0.18s ease;

    &:hover:not(:disabled) {
      border-color: transparent;
      background: linear-gradient(135deg, #1490ad 0%, #0b6f8e 100%);
      color: #fff;
      filter: brightness(1.08);
    }

    &:active:not(:disabled) {
      transform: translateY(1px);
    }

    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  }
}

.mr-spin {
  width: 12px;
  height: 12px;
  border: 1.6px solid rgba(255, 255, 255, 0.45);
  border-top-color: #fff;
  border-radius: 50%;
  animation: mr-spin 0.7s linear infinite;
}

@keyframes mr-spin {
  to {
    transform: rotate(360deg);
  }
}

.mr-bar__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.mr-bar__period {
  font-size: 12px;
  color: #6f8394;
}

.mr-bar__mock {
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: #fff4e5;
  color: #a05f12;
  font-size: 11px;
  line-height: 22px;
}

/* ================= 错误 / 骨架 / 空态 ================= */
.mr-error {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 12px;
  padding: 8px 12px;
  border: 1px solid #f7dada;
  border-radius: 10px;
  background: #fff6f6;
  color: #c2413f;
  font-size: 12.5px;

  svg {
    flex: none;
    width: 14px;
    height: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
  }
}

.mr-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;

  span,
  &__cover {
    display: block;
    border-radius: 16px;
    background: linear-gradient(90deg, #eef2f9 25%, #f6f9fd 37%, #eef2f9 63%);
    background-size: 400% 100%;
    animation: mr-shimmer 1.3s ease infinite;
  }

  &__cover {
    height: 140px;
  }

  &__row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px;
    border: 1px solid var(--mr-line);
    border-radius: 16px;
    background: #fff;
  }

  &__badge {
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: #eef2f9;
  }

  &__line {
    height: 12px;
    flex: 1;
    border-radius: 999px;
    background: linear-gradient(90deg, #eef2f9 25%, #f6f9fd 37%, #eef2f9 63%);
    background-size: 400% 100%;
    animation: mr-shimmer 1.3s ease infinite;

    &.is-short {
      flex: 0 0 22%;
    }
  }
}

@keyframes mr-shimmer {
  0% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0 50%;
  }
}

.mr-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 340px;
  padding: 40px 24px;
  border: 1px solid var(--mr-line);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);

  &__art {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 62px;
    height: 62px;
    margin-bottom: 16px;
    border-radius: 20px;
    background: linear-gradient(135deg, #eaf4f6 0%, #ddeef2 100%);
    color: #3f93a8;

    svg {
      width: 26px;
      height: 26px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  }

  h3 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--mr-ink);
  }

  p {
    max-width: 400px;
    margin: 8px 0 0;
    font-size: 12px;
    line-height: 19px;
    color: #8b98ad;
    text-align: center;
  }
}

/* ================= 报头 ================= */
.mr-report {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mr-cover {
  position: relative;
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 14px 22px 13px;
  border: 1px solid #d6e6ec;
  border-radius: 18px;
  background:
    radial-gradient(circle at 100% 0%, rgba(20, 144, 173, 0.12), transparent 44%),
    radial-gradient(circle at 0% 100%, rgba(20, 144, 173, 0.06), transparent 40%),
    linear-gradient(135deg, #ffffff 0%, #f3f9fb 100%);
  box-shadow: 0 18px 40px -34px rgba(11, 111, 142, 0.9);
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: linear-gradient(180deg, #1490ad, #0b6f8e);
  }

  &::after {
    content: '';
    position: absolute;
    right: -78px;
    top: -96px;
    width: 270px;
    height: 270px;
    border-radius: 50%;
    border: 1px solid rgba(11, 111, 142, 0.08);
    pointer-events: none;
  }

  &__data {
    position: relative;
    z-index: 1;
    flex: none;
    display: flex;
    align-items: center;
    gap: 18px;
    padding-right: 22px;
    border-right: 1px solid rgba(11, 111, 142, 0.12);
  }

  &__metrics {
    flex: none;
    display: grid;
    grid-template-columns: repeat(2, minmax(128px, 1fr));
    gap: 8px 16px;
    padding: 2px 2px 2px 6px;
  }

  &__ring {
    position: relative;
    flex: none;
    width: 118px;
    display: flex;
    flex-direction: column;
    align-items: center;

    svg {
      width: 92px;
      height: 92px;
      transform: rotate(-90deg);
    }
  }

  &__ring-center {
    position: absolute;
    top: 27px;
    left: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    transform: translateX(-50%);
    pointer-events: none;

    b {
      font-size: 18px;
      font-weight: 700;
      line-height: 1.1;
      color: var(--mr-ink);
    }

    span {
      margin-top: 1px;
      font-size: 9.5px;
      color: #8b98ad;
    }
  }

  &__desc {
    position: relative;
    z-index: 1;
    min-width: 0;
    flex: 0 1 auto;
    margin-left: auto;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: 4px 9px;
    margin: 0;
    font-size: 12px;
    line-height: 1.6;
    color: #5c7385;

    b {
      font-weight: 700;
      color: #0b6f8e;
    }

    i {
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: #c5d3dd;
    }
  }

  &__text {
    max-width: 420px;
    margin: 6px 0 0;
    font-size: 11.5px;
    line-height: 1.65;
    color: #5c7385;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
  }

  &__mock {
    height: 19px;
    padding: 0 7px;
    border-radius: 999px;
    background: #fff4e5;
    color: #a05f12;
    font-size: 10px;
    line-height: 19px;
  }
}

.mr-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 11px;
  border: 1px solid #cfe3e9;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.86);
  color: #0b6f8e;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.18s ease;

  svg {
    width: 12px;
    height: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
  }

  &:hover {
    border-color: #a9d1dc;
    background: #eaf4f6;
  }
}

.mr-cover-metric {
  min-width: 0;

  &__label {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: #6d93a2;
    white-space: nowrap;

    &::before {
      content: '';
      flex: none;
      width: 8px;
      height: 2px;
      border-radius: 2px;
      background: #6fb2c4;
    }
  }

  &__value {
    display: flex;
    align-items: baseline;
    gap: 2px;
    margin-top: 2px;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.05;
    color: var(--mr-ink);
    font-variant-numeric: tabular-nums;

    i {
      font-style: normal;
      font-size: 10px;
      font-weight: 400;
      color: #8aa3b2;
    }
  }

  &__foot {
    margin-top: 2px;
    font-size: 10px;
    line-height: 1.4;
    color: #6f8a99;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &.is-alert {
    .mr-cover-metric__label::before {
      background: #d98d84;
    }

    .mr-cover-metric__value {
      color: #b3392b;
    }
  }
}

.mr-ring__track {
  fill: none;
  stroke: #e9f1f4;
  stroke-width: 10;
}

.mr-ring__seg {
  fill: none;
  stroke-width: 10;
  stroke-linecap: butt;
}

.mr-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2px 9px;
  margin-top: 3px;

  &__item {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 10.5px;
    color: #6f8394;
    white-space: nowrap;

    i {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    b {
      font-weight: 600;
      color: #33475b;
    }
  }
}

@media (max-width: 1100px) {
  .mr-cover {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .mr-cover__data {
    justify-content: space-between;
    padding-right: 0;
    padding-bottom: 12px;
    border-right: 0;
    border-bottom: 1px solid rgba(11, 111, 142, 0.12);
  }

  .mr-cover__desc {
    margin-left: 0;
  }
}

@media (max-width: 640px) {
  .mr-cover__data {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .mr-cover__metrics {
    width: 100%;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* ================= 组件分组手风琴 ================= */
.mr-groups {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mr-group {
  border: 1px solid var(--mr-line);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  overflow: hidden;
  transition: box-shadow 0.22s ease, border-color 0.22s ease;

  &.is-open {
    border-color: #d7e6eb;
    box-shadow: 0 2px 4px rgba(15, 23, 42, 0.04), 0 22px 46px -34px rgba(15, 23, 42, 0.7);
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 14px;
    cursor: pointer;
    user-select: none;
    transition: background 0.18s ease;

    &:hover {
      background: #f9fcfd;
    }
  }

  &__badge {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    color: #fff;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
  }

  &__title {
    min-width: 0;
    flex: none;
    max-width: 240px;

    h2 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--mr-ink);
    }

    p {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin: 3px 0 0;
      font-size: 11.5px;
      color: #8b98ad;

      i {
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: #d5dde9;
      }
    }
  }

  &__chev {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 24px;
    height: 24px;
    border-radius: 8px;
    color: #9aa7ba;
    transition: transform 0.22s ease, background 0.18s ease, color 0.18s ease;

    svg {
      width: 13px;
      height: 13px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  }

  &.is-open &__chev {
    transform: rotate(90deg);
    color: #0b6f8e;
    background: #e6f2f5;
  }

  &__body {
    padding: 0 12px 12px;
  }
}

.mr-tabs {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border: 1px solid #e6edf3;
  border-radius: 10px;
  background: #f6f9fc;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: #d5e0ea transparent;

  &::-webkit-scrollbar {
    height: 5px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d5e0ea;
    border-radius: 999px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #c2d2e0;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }
}

.mr-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex: none;
  max-width: 260px;
  height: 28px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.18s ease;

  &__dot {
    flex: none;
    width: 6px;
    height: 6px;
    margin: 0;
    border-radius: 50%;
    background: #b8c4d0;
    box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.9);

    &.is-danger {
      background: #c9544a;
    }

    &.is-warn {
      background: #d39a3a;
    }

    &.is-ok {
      background: #2f9a7c;
    }
  }

  &__name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover {
    background: #e9f4f6;
    color: #334155;
  }

  &.is-on {
    border-color: #cfe2e8;
    background: #fff;
    color: #0b6f8e;
    font-weight: 500;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);

    .mr-tab__dot {
      box-shadow: 0 0 0 2px #eef7f9;
    }
  }
}

.mr-detail-card {
  padding: 12px 14px 13px;
  border: 1px solid #e8eef4;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
}

@media (max-width: 900px) {
  .mr-group__head {
    flex-wrap: wrap;
    row-gap: 8px;
  }

  .mr-group__title {
    flex: 1;
    max-width: none;
  }

  .mr-tabs {
    order: 4;
    flex: 1 1 100%;
  }
}
</style>
