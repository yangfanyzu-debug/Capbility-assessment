<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import {
  moduleOptions,
  resourceApplications,
  type ModuleOption,
  type ResourceApplication,
} from "./model";
import {
  historySeries,
  moduleLimits,
  recommended,
  riskLevel,
  simulationSeries,
  type Metric,
  type SimulationParams,
} from "./simulation";

interface Selection {
  group: string;
  subgroup: string;
  leaf: string;
}
const ticket = ref("");
const loadedTicket = ref("");
const step = ref(1);
const selections = reactive<Record<number, Selection>>({});
const forms = reactive<Record<string, SimulationParams>>({});
const simulated = reactive<Record<string, boolean>>({});
const adopted = reactive<Record<string, SimulationParams>>({});
const activeModule = ref("");
const warning = ref("");
const archived = ref(false);
const selectionSignature = ref("");
const application = computed<ResourceApplication | null>(
  () => resourceApplications[loadedTicket.value] || null,
);
const ticketOptions = Object.entries(resourceApplications).map(
  ([id, value]) => ({ id, label: `${id}（${value.system}）` }),
);
const selectedModules = computed(() => [
  ...new Set(
    application.value?.equip
      .map((_, index) => selections[index]?.leaf)
      .filter((value): value is string => Boolean(value)) || [],
  ),
]);
const activeParams = computed(() => forms[activeModule.value]);
const activeLimits = computed(() =>
  application.value
    ? moduleLimits(application.value, activeModule.value)
    : null,
);
const adoptedCount = computed(
  () => selectedModules.value.filter((module) => adopted[module]).length,
);
const metrics: { key: Metric; label: string; unit: string }[] = [
  { key: "cpu", label: "CPU 使用率", unit: "近 24 小时" },
  { key: "mem", label: "内存使用率", unit: "近 24 小时" },
  { key: "disk", label: "磁盘使用率", unit: "近一个月" },
];

function firstLeaf(comp: string): Selection {
  const group =
    moduleOptions.find((item) => item.label.toLowerCase().includes(comp)) ||
    moduleOptions[0];
  const subgroup = group.children?.[0];
  return {
    group: group.label,
    subgroup: subgroup?.label || "",
    leaf: subgroup?.children?.[0]?.value || "",
  };
}

function subgroupOptions(index: number): ModuleOption[] {
  return (
    moduleOptions.find((option) => option.label === selections[index]?.group)
      ?.children || []
  );
}

function leafOptions(index: number): ModuleOption[] {
  return (
    subgroupOptions(index).find(
      (option) => option.label === selections[index]?.subgroup,
    )?.children || []
  );
}

function changeGroup(index: number) {
  const subgroup = subgroupOptions(index)[0];
  selections[index].subgroup = subgroup?.label || "";
  selections[index].leaf = subgroup?.children?.[0]?.value || "";
}

function changeSubgroup(index: number) {
  selections[index].leaf = leafOptions(index)[0]?.value || "";
}

function loadApplication() {
  warning.value = "";
  if (!ticket.value) {
    warning.value = "请选择申请单号。";
    return;
  }
  loadedTicket.value = ticket.value;
  step.value = 1;
  archived.value = false;
  selectionSignature.value = "";
  for (const key of Object.keys(selections)) delete selections[Number(key)];
  for (const key of Object.keys(forms)) delete forms[key];
  for (const key of Object.keys(simulated)) delete simulated[key];
  for (const key of Object.keys(adopted)) delete adopted[key];
  application.value?.equip.forEach((item, index) => {
    selections[index] = firstLeaf(item.comp);
  });
}

function reset() {
  ticket.value = "";
  loadedTicket.value = "";
  step.value = 1;
  warning.value = "";
  archived.value = false;
  selectionSignature.value = "";
  activeModule.value = "";
  for (const key of Object.keys(selections)) delete selections[Number(key)];
  for (const key of Object.keys(forms)) delete forms[key];
  for (const key of Object.keys(simulated)) delete simulated[key];
  for (const key of Object.keys(adopted)) delete adopted[key];
}

function goToSimulation() {
  warning.value = "";
  if (
    !application.value ||
    !application.value.equip.every((_, index) =>
      Boolean(selections[index]?.leaf),
    )
  ) {
    warning.value = "请为每项设备选择具体模块。";
    return;
  }
  const signature = application.value.equip
    .map((_, index) => selections[index]?.leaf)
    .join("|");
  if (signature !== selectionSignature.value) {
    for (const key of Object.keys(forms)) delete forms[key];
    for (const key of Object.keys(simulated)) delete simulated[key];
    for (const key of Object.keys(adopted)) delete adopted[key];
    selectionSignature.value = signature;
  }
  activeModule.value = selectedModules.value[0];
  for (const module of selectedModules.value)
    forms[module] ||= recommended(application.value, module);
  step.value = 2;
}

function history(metric: Metric, module = activeModule.value): number[] {
  if (!application.value) return [];
  return historySeries(
    application.value,
    module,
    selectedModules.value.indexOf(module),
    metric,
  );
}

function simulation(
  metric: Metric,
  module = activeModule.value,
  form = forms[module],
): number[] {
  if (!application.value || !form) return [];
  return simulationSeries(
    application.value,
    module,
    selectedModules.value.indexOf(module),
    metric,
    form,
  );
}

function points(values: number[]): string {
  return values
    .map(
      (value, index) =>
        `${16 + (index * 574) / Math.max(values.length - 1, 1)},${122 - value}`,
    )
    .join(" ");
}

function peak(
  metric: Metric,
  simulatedValue = false,
  module = activeModule.value,
  form = forms[module],
): number | null {
  const values = simulatedValue
    ? simulation(metric, module, form)
    : history(metric, module);
  return values.length ? Math.max(...values) : null;
}

function risk(
  module = activeModule.value,
  form = forms[module],
  useSimulation = Boolean(simulated[module]),
): "低风险" | "中风险" | "高风险" {
  return riskLevel(
    (["cpu", "mem", "disk"] as Metric[]).flatMap((metric) =>
      useSimulation
        ? simulation(metric, module, form)
        : history(metric, module),
    ),
  );
}

function adoptCurrent() {
  if (!simulated[activeModule.value]) {
    warning.value = "请先运行当前模块的仿真。";
    return;
  }
  adopted[activeModule.value] = { ...activeParams.value };
  warning.value = `${activeModule.value} 的演示方案已采用。`;
}

function invalidateCurrent() {
  delete adopted[activeModule.value];
  simulated[activeModule.value] = false;
  warning.value = "参数已变化，请重新仿真并采用当前模块方案。";
}

function resetCurrent() {
  if (!application.value) return;
  forms[activeModule.value] = recommended(
    application.value,
    activeModule.value,
  );
  invalidateCurrent();
}

function goToReport() {
  const missing = selectedModules.value.filter((module) => !adopted[module]);
  if (missing.length) {
    warning.value = `请先仿真并采用以下模块的方案：${missing.join("、")}。`;
    return;
  }
  warning.value = "";
  step.value = 3;
}

function printReport() {
  window.print();
}
</script>

<template>
  <div class="wb-page wb-resource">
    <div class="wb-wizard-steps">
      <div
        v-for="(label, index) in ['获取申请单', '方案仿真', '审核报告']"
        :key="label"
        :class="{ current: step === index + 1, done: step > index + 1 }"
      >
        <span>{{ index + 1 }}</span
        ><b>{{ label }}</b>
      </div>
    </div>
    <p v-if="warning" class="wb-inline-notice" role="status">{{ warning }}</p>

    <section v-show="step === 1" class="wb-card wb-wizard-panel">
      <div class="wb-section-head">
        <div>
          <span class="wb-kicker">第 1 步</span>
          <h2>获取 ITSM 申请单</h2>
        </div>
        <span class="wb-demo-pill">演示申请单</span>
      </div>
      <div class="wb-form-row">
        <label
          >申请单号<select v-model="ticket">
            <option value="">— 请选择申请单号 —</option>
            <option
              v-for="option in ticketOptions"
              :key="option.id"
              :value="option.id"
            >
              {{ option.label }}
            </option>
          </select></label
        ><button class="wb-primary" @click="loadApplication">加载申请单</button>
      </div>
      <template v-if="application"
        ><div class="wb-application-summary">
          <span class="wb-kicker">申请单内容 · {{ application.scenario }}</span>
          <h3>{{ application.title }}</h3>
          <dl>
            <div>
              <dt>系统名称</dt>
              <dd>{{ application.system }}</dd>
            </div>
            <div>
              <dt>支撑业务</dt>
              <dd>{{ application.business }}</dd>
            </div>
            <div>
              <dt>申请原因</dt>
              <dd>{{ application.reason }}</dd>
            </div>
          </dl>
        </div>
        <h3 class="wb-subhead">设备清单与涉及模块</h3>
        <div
          v-for="(equipment, index) in application.equip"
          :key="index"
          class="wb-equipment"
        >
          <div>
            <b>{{ index + 1 }}、{{ equipment.name }}</b
            ><small>{{ equipment.count }} · {{ equipment.spec }}</small>
          </div>
          <div class="wb-cascade">
            <select
              v-model="selections[index].group"
              :aria-label="`${equipment.name} 组件`"
              @change="changeGroup(index)"
            >
              <option
                v-for="option in moduleOptions"
                :key="option.label"
                :value="option.label"
              >
                {{ option.label }}
              </option></select
            ><select
              v-model="selections[index].subgroup"
              :aria-label="`${equipment.name} 分类`"
              @change="changeSubgroup(index)"
            >
              <option
                v-for="option in subgroupOptions(index)"
                :key="option.label"
                :value="option.label"
              >
                {{ option.label }}
              </option></select
            ><select
              v-model="selections[index].leaf"
              :aria-label="`${equipment.name} 实例`"
            >
              <option
                v-for="option in leafOptions(index)"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
          </div>
        </div>
      </template>
      <div class="wb-wizard-actions">
        <button @click="reset">重置</button
        ><button
          class="wb-primary"
          :disabled="!application"
          @click="goToSimulation"
        >
          下一步：方案仿真
        </button>
      </div>
    </section>

    <section
      v-if="step === 2 && application && activeParams"
      class="wb-card wb-wizard-panel"
    >
      <div class="wb-section-head">
        <div>
          <span class="wb-kicker">第 2 步</span>
          <h2>方案仿真 · 参数调整</h2>
        </div>
        <span
          >{{ adoptedCount }} / {{ selectedModules.length }} 模块已采用</span
        >
      </div>
      <div class="wb-module-tabs">
        <button
          v-for="module in selectedModules"
          :key="module"
          :class="{ active: activeModule === module }"
          @click="
            activeModule = module;
            warning = '';
          "
        >
          {{ module }} <span v-if="adopted[module]">✓</span>
        </button>
      </div>
      <div class="wb-sim-grid">
        <div class="wb-sim-charts">
          <article
            v-for="metric in metrics"
            :key="metric.key"
            class="wb-chart-card"
          >
            <header>
              <strong>{{ metric.label }}</strong
              ><small
                >{{ metric.unit }} ·
                {{
                  peak(metric.key) === null
                    ? "暂无历史数据"
                    : `历史峰值 ${peak(metric.key)}%`
                }}
                <template v-if="simulated[activeModule]"
                  >· 仿真峰值 {{ peak(metric.key, true) }}%</template
                ></small
              >
            </header>
            <svg
              viewBox="0 0 610 140"
              role="img"
              :aria-label="`${activeModule} ${metric.label}演示曲线`"
            >
              <line x1="16" x2="590" y1="122" y2="122" stroke="#dce4eb" />
              <polyline
                v-if="history(metric.key).length"
                :points="points(history(metric.key))"
                fill="none"
                stroke="#7896a5"
                stroke-width="2.5"
              />
              <polyline
                v-if="simulated[activeModule]"
                :points="points(simulation(metric.key))"
                fill="none"
                stroke="#0b718e"
                stroke-width="2.5"
              />
            </svg>
            <div class="wb-chart-legend">
              <span v-if="history(metric.key).length">— 历史数据</span>
              <span v-else>新增扩容暂无历史数据</span>
              <span v-if="simulated[activeModule]">— 仿真数据</span>
            </div>
          </article>
        </div>
        <aside class="wb-sim-params">
          <h3>仿真参数调整</h3>
          <label
            >机器类型<select
              v-model="activeParams.type"
              @change="invalidateCurrent"
            >
              <option>物理机</option>
              <option>虚拟机</option>
              <option>容器</option>
            </select></label
          ><label
            >机器 CPU <b>{{ activeParams.cpu }} 核</b
            ><input
              v-model.number="activeParams.cpu"
              type="range"
              min="1"
              :max="activeLimits?.cpu"
              @input="invalidateCurrent" /></label
          ><label
            >机器内存 <b>{{ activeParams.mem }} GB</b
            ><input
              v-model.number="activeParams.mem"
              type="range"
              min="1"
              :max="activeLimits?.mem"
              @input="invalidateCurrent" /></label
          ><label
            >机器磁盘 <b>{{ activeParams.disk }} GB</b
            ><input
              v-model.number="activeParams.disk"
              type="range"
              min="10"
              :max="activeLimits?.disk"
              step="10"
              @input="invalidateCurrent" /></label
          ><label
            >机器数量 <b>{{ activeParams.count }} 台</b
            ><input
              v-model.number="activeParams.count"
              type="range"
              min="1"
              :max="activeLimits?.count"
              @input="invalidateCurrent"
          /></label>
          <div
            class="wb-risk"
            :class="
              simulated[activeModule] || history('cpu').length
                ? risk(activeModule)
                : '待仿真'
            "
          >
            当前方案风险：<b>{{
              simulated[activeModule] || history("cpu").length
                ? risk(activeModule)
                : "待仿真"
            }}</b>
          </div>
          <p v-if="application.type === '扩容'">
            新增扩容暂无历史数据，仿真曲线按演示通用标准生成，不能作为容量承诺。所有方案均需人工审批。
          </p>
          <p v-else>
            基于演示历史曲线与节点规格进行水位拟合。所有方案均需人工审批。
          </p>
          <div class="wb-actions">
            <button
              class="wb-primary"
              @click="
                simulated[activeModule] = true;
                warning = '仿真已完成（演示数据）。';
              "
            >
              仿真</button
            ><button @click="resetCurrent">重置方案</button
            ><button @click="adoptCurrent">采用此方案</button>
          </div>
        </aside>
      </div>
      <div class="wb-wizard-actions">
        <button @click="step = 1">上一步</button
        ><button class="wb-primary" @click="goToReport">
          下一步：生成审核报告
        </button>
      </div>
    </section>

    <section
      v-if="step === 3 && application"
      class="wb-card wb-wizard-panel wb-report"
    >
      <div class="wb-section-head">
        <div>
          <span class="wb-kicker">第 3 步</span>
          <h2>容量方案审核报告</h2>
        </div>
        <span class="wb-demo-pill">演示方案 · 不提交生产变更</span>
      </div>
      <div class="wb-application-summary">
        <h3>{{ application.title }}</h3>
        <p>
          {{ application.system }} · {{ application.scenario }} ·
          {{ loadedTicket }}
        </p>
        <p>{{ application.reason }}</p>
      </div>
      <div class="wb-table-scroll">
        <table class="wb-server-table">
          <thead>
            <tr>
              <th>模块</th>
              <th>机器类型</th>
              <th>CPU</th>
              <th>内存</th>
              <th>磁盘</th>
              <th>数量</th>
              <th>仿真风险</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="module in selectedModules" :key="module">
              <td>
                <b>{{ module }}</b>
              </td>
              <td>{{ adopted[module]?.type }}</td>
              <td>{{ adopted[module]?.cpu }} 核</td>
              <td>{{ adopted[module]?.mem }} GB</td>
              <td>{{ adopted[module]?.disk }} GB</td>
              <td>{{ adopted[module]?.count }} 台</td>
              <td>{{ risk(module, adopted[module]) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="wb-subhead">历史与仿真峰值</h3>
      <div class="wb-table-scroll">
        <table class="wb-server-table">
          <thead>
            <tr>
              <th>模块</th>
              <th>历史 CPU / 内存</th>
              <th>仿真 CPU / 内存</th>
              <th>仿真磁盘</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="module in selectedModules" :key="module">
              <td>{{ module }}</td>
              <td v-if="history('cpu', module).length">
                {{ peak("cpu", false, module) }}% /
                {{ peak("mem", false, module) }}%
              </td>
              <td v-else>暂无历史数据</td>
              <td>
                {{ peak("cpu", true, module, adopted[module]) }}% /
                {{ peak("mem", true, module, adopted[module]) }}%
              </td>
              <td>{{ peak("disk", true, module, adopted[module]) }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div
        v-for="module in selectedModules"
        :key="module"
        class="wb-report-charts"
      >
        <h3 class="wb-subhead">{{ module }} · 仿真曲线</h3>
        <div class="wb-report-chart-grid">
          <article
            v-for="metric in metrics"
            :key="metric.key"
            class="wb-chart-card"
          >
            <header>
              <strong>{{ metric.label }}</strong
              ><small>{{ metric.unit }}</small>
            </header>
            <svg
              viewBox="0 0 610 140"
              role="img"
              :aria-label="`${module} ${metric.label}审核曲线`"
            >
              <line x1="16" x2="590" y1="122" y2="122" stroke="#dce4eb" />
              <polyline
                v-if="history(metric.key, module).length"
                :points="points(history(metric.key, module))"
                fill="none"
                stroke="#7896a5"
                stroke-width="2.5"
              />
              <polyline
                :points="
                  points(simulation(metric.key, module, adopted[module]))
                "
                fill="none"
                stroke="#0b718e"
                stroke-width="2.5"
              />
            </svg>
            <div class="wb-chart-legend">
              {{
                history(metric.key, module).length
                  ? "— 历史数据　— 仿真数据"
                  : "— 仿真数据（无历史数据）"
              }}
            </div>
          </article>
        </div>
      </div>
      <p class="wb-verify-note">
        方案依据为原 HTML
        页面的模拟曲线与示例参数，不能作为真实资源申请审批依据。
      </p>
      <div v-if="archived" class="wb-inline-notice" role="status">
        演示方案已在当前页面归档；未创建工单或修改后端数据。
      </div>
      <div class="wb-wizard-actions">
        <button @click="step = 2">上一步</button
        ><button @click="printReport">导出 / 打印</button
        ><button class="wb-primary" @click="archived = true">
          归档演示方案
        </button>
      </div>
    </section>
  </div>
</template>
