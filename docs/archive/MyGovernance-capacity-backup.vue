<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import {
  governanceSummaries,
  managedSystems,
  type GovernanceTask,
  type Recommendation,
} from "./model";

const props = defineProps<{ systemId: string }>();
const emit = defineEmits<{
  selectSystem: [id: string];
  openProfile: [id: string, cluster: string];
}>();

const system = computed(
  () =>
    managedSystems.find((item) => item.id === props.systemId) ||
    managedSystems[0],
);
const summary = computed(() => governanceSummaries[system.value.id]);
const decisions = ref<Record<string, "adopted" | "rejected">>({});
const flows = ref<
  Record<string, { recommendation: Recommendation; phase: number }>
>({});
const selectedTask = ref<GovernanceTask | null>(null);
const showVerification = ref(false);
const stages = [
  "创建治理事项",
  "生成 JIRA 变更单",
  "生成 CICD 执行单",
  "跟进执行进度",
  "验证治理效果",
  "完成治理闭环",
];
const timers = new Set<number>();

function decisionKey(id: string) {
  return `${system.value.id}:${id}`;
}

function adopt(recommendation: Recommendation) {
  const id = system.value.id;
  decisions.value[`${id}:${recommendation.id}`] = "adopted";
  flows.value[id] = { recommendation, phase: 0 };
  const timer = window.setInterval(() => {
    const flow = flows.value[id];
    if (
      !flow ||
      flow.recommendation.id !== recommendation.id ||
      flow.phase >= stages.length
    ) {
      window.clearInterval(timer);
      timers.delete(timer);
      return;
    }
    flow.phase += 1;
  }, 2000);
  timers.add(timer);
}

function reject(recommendation: Recommendation) {
  decisions.value[decisionKey(recommendation.id)] = "rejected";
}

onBeforeUnmount(() => {
  for (const timer of timers) window.clearInterval(timer);
});
</script>

<template>
  <div class="wb-page">
    <header class="wb-context wb-card">
      <div>
        <span class="wb-kicker">当前治理范围 · 演示数据</span>
        <h1>{{ system.name }}</h1>
        <p>{{ system.domain }} · 点击左侧系统切换治理上下文</p>
      </div>
      <button class="wb-primary" @click="emit('openProfile', system.id, '')">
        进入系统画像
      </button>
    </header>
    <div class="wb-overview-grid">
      <section class="wb-card wb-priority-panel">
        <div class="wb-section-head">
          <div>
            <h2>我负责的系统治理优先级</h2>
            <p>选择系统后，右侧建议同步切换</p>
          </div>
          <span>{{ managedSystems.length }} 个系统</span>
        </div>
        <div class="wb-system-list">
          <button
            v-for="item in managedSystems"
            :key="item.id"
            class="wb-system-row"
            :class="{ selected: item.id === system.id }"
            :aria-pressed="item.id === system.id"
            @click="emit('selectSystem', item.id)"
          >
            <span class="wb-system-name"
              ><b class="wb-code">{{ item.code }}</b
              ><span
                ><strong>{{ item.name }}</strong
                ><small>{{ item.domain }} · {{ item.hint }}</small></span
              ></span
            >
            <span class="wb-metric"
              ><small>低使用率</small><b>{{ item.low }}</b></span
            >
            <span class="wb-metric"
              ><small>高使用率</small><b>{{ item.high }}</b></span
            >
            <span class="wb-metric"
              ><small>合理</small><b>{{ item.normal }}</b></span
            >
            <span class="wb-metric"
              ><small>优先级</small><b>{{ item.priority }}</b></span
            >
            <span class="wb-level" :class="item.level.toLowerCase()">{{
              item.level === "P1"
                ? "紧急"
                : item.level === "P2"
                  ? "重点"
                  : "常规"
            }}</span>
          </button>
        </div>
      </section>
      <section class="wb-card wb-advice-panel">
        <div class="wb-section-head">
          <div>
            <h2>{{ system.name }}治理建议</h2>
            <p>由演示服务器信号与治理规则生成</p>
          </div>
          <span>{{ summary.recommendations.length }} 条建议</span>
        </div>
        <article
          v-for="(item, index) in summary.recommendations"
          :key="item.id"
          class="wb-advice"
        >
          <span class="wb-advice-index">{{
            String(index + 1).padStart(2, "0")
          }}</span>
          <div>
            <div class="wb-advice-title">
              <strong>{{ item.title }}</strong
              ><small>{{ item.target }}</small>
            </div>
            <p>{{ item.body }}</p>
            <div class="wb-actions">
              <button @click="emit('openProfile', system.id, item.cluster)">
                查看分析
              </button>
              <template v-if="!decisions[decisionKey(item.id)]"
                ><button class="wb-primary" @click="adopt(item)">
                  采纳建议</button
                ><button @click="reject(item)">拒绝建议</button></template
              >
              <span
                v-else
                class="wb-decision"
                :class="decisions[decisionKey(item.id)]"
                >{{
                  decisions[decisionKey(item.id)] === "adopted"
                    ? "已采纳"
                    : "已拒绝"
                }}
                · 演示记录</span
              >
            </div>
          </div>
        </article>
      </section>
    </div>

    <section v-if="flows[system.id]" class="wb-card wb-flow">
      <div class="wb-section-head">
        <div>
          <h2>治理执行流程</h2>
          <p>
            {{ system.name }} · 已采纳「{{
              flows[system.id].recommendation.title
            }}」
          </p>
        </div>
        <span class="wb-demo-pill">演示流程 · 不创建外部单据</span>
      </div>
      <div class="wb-flow-ids">
        <span
          >平台治理事项 <b>CAP-DEMO-{{ system.code }}</b></span
        ><span
          >JIRA 示例单号
          <b>{{ flows[system.id].recommendation.jiraNo }}</b></span
        ><span
          >CICD 示例单号
          <b>{{ flows[system.id].recommendation.cicdNo }}</b></span
        >
      </div>
      <div class="wb-flow-steps">
        <div
          v-for="(step, index) in stages"
          :key="step"
          :class="{
            done: index < flows[system.id].phase,
            current: index === flows[system.id].phase,
          }"
        >
          <span>{{ index < flows[system.id].phase ? "✓" : index + 1 }}</span
          ><b>{{ step }}</b>
        </div>
      </div>
      <p class="wb-flow-status">
        {{
          flows[system.id].phase >= stages.length
            ? "演示流程已结束"
            : `正在模拟：${stages[flows[system.id].phase]}`
        }}
      </p>
    </section>

    <div class="wb-lower-grid">
      <section class="wb-card">
        <div class="wb-section-head">
          <div>
            <h2>正在治理的事项</h2>
            <p>{{ system.name }}当前示例治理任务</p>
          </div>
          <span>{{ summary.tasks.length }} 项</span>
        </div>
        <div class="wb-task-list">
          <article v-for="task in summary.tasks" :key="task.id" class="wb-task">
            <div>
              <small>{{ task.id }} · {{ task.owner }}</small
              ><strong>{{ task.title }}</strong
              ><span>{{ task.status }} · {{ task.workOrder || "待提单" }}</span>
            </div>
            <button @click="selectedTask = task">查看跟进记录</button>
          </article>
        </div>
      </section>
      <section class="wb-card">
        <div class="wb-section-head">
          <div>
            <h2>效果验证</h2>
            <p>{{ system.name }}变更后水位与基线对比</p>
          </div>
          <span>{{ summary.verification.day }}</span>
        </div>
        <div class="wb-verify-grid">
          <div>
            <small>变更前 CPU 峰值</small
            ><b>{{ summary.verification.beforeCpu }}</b>
          </div>
          <div>
            <small>变更后 CPU 峰值</small
            ><b>{{ summary.verification.afterCpu }}</b>
          </div>
          <div>
            <small>内存峰值变化</small><b>{{ summary.verification.memory }}</b>
          </div>
          <div>
            <small>异常 / 告警</small><b>{{ summary.verification.alerts }}</b>
          </div>
        </div>
        <p class="wb-verify-note">{{ summary.verification.conclusion }}</p>
        <button @click="showVerification = true">查看验证详情</button>
      </section>
    </div>

    <div
      v-if="selectedTask || showVerification"
      class="wb-modal-backdrop"
      @click.self="
        selectedTask = null;
        showVerification = false;
      "
    >
      <section
        class="wb-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="selectedTask ? '治理任务跟进记录' : '效果验证详情'"
      >
        <button
          class="wb-modal-close"
          aria-label="关闭"
          @click="
            selectedTask = null;
            showVerification = false;
          "
        >
          ×
        </button>
        <template v-if="selectedTask"
          ><span class="wb-kicker">演示跟进记录 · {{ selectedTask.id }}</span>
          <h2>{{ selectedTask.title }}</h2>
          <p>
            负责人：{{ selectedTask.owner }} · 当前状态：{{
              selectedTask.status
            }}
          </p>
          <div class="wb-demo-timeline">
            <p>发现容量信号并形成治理建议</p>
            <p>人工查看证据并决定是否建单</p>
            <p>
              {{
                selectedTask.workOrder
                  ? `${selectedTask.workOrder} · ${selectedTask.workStatus}`
                  : "尚未创建外部工单"
              }}
            </p>
            <p>观察变更效果并记录结论</p>
          </div></template
        >
        <template v-else
          ><span class="wb-kicker"
            >{{ summary.verification.ticket }} · 演示快照</span
          >
          <h2>{{ summary.verification.title }}</h2>
          <p>
            {{ summary.verification.status }} · {{ summary.verification.day }}
          </p>
          <p class="wb-verify-note">
            {{ summary.verification.conclusion }}
          </p></template
        >
      </section>
    </div>
  </div>
</template>
