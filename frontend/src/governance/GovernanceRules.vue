<script setup lang="ts">
import { computed, ref } from "vue";

const categories = ["全部文件", "管理办法", "制度规定", "技术规范", "操作细则"];
const documents = [
  {
    title: "信息系统容量管理办法",
    categories: ["管理办法"],
    path: "governance/policies/information-system-capacity-management.pdf",
    references: 32,
  },
  {
    title: "生产系统容量风险分级与处置管理规定",
    categories: ["制度规定"],
    path: "governance/policies/capacity-risk-classification.pdf",
    references: 27,
  },
  {
    title: "基础设施资源申请与容量评估管理办法",
    categories: ["管理办法", "操作细则"],
    path: "governance/policies/resource-application-and-assessment.pdf",
    references: 24,
  },
  {
    title: "生产系统扩缩容变更管理细则",
    categories: ["操作细则"],
    path: "governance/procedures/production-scaling-change.docx",
    references: 21,
  },
  {
    title: "容量基线制定与季度复核规范",
    categories: ["技术规范"],
    path: "governance/standards/capacity-baseline-quarterly-review.pdf",
    references: 19,
  },
  {
    title: "服务器资源利用率治理标准",
    categories: ["技术规范"],
    path: "governance/standards/server-utilization-governance.pdf",
    references: 18,
  },
  {
    title: "数据库容量水位管理规范",
    categories: ["技术规范", "制度规定"],
    path: "governance/standards/database-capacity-watermark.pdf",
    references: 17,
  },
  {
    title: "中间件集群容量配置规范",
    categories: ["技术规范"],
    path: "governance/standards/middleware-cluster-sizing.pdf",
    references: 15,
  },
  {
    title: "容器平台资源配额管理规范",
    categories: ["技术规范"],
    path: "governance/standards/container-resource-quota.pdf",
    references: 13,
  },
  {
    title: "容量治理事项闭环管理细则",
    categories: ["操作细则"],
    path: "governance/procedures/governance-item-lifecycle.docx",
    references: 12,
  },
  {
    title: "容量变更效果验证与观察期管理细则",
    categories: ["操作细则", "制度规定"],
    path: "governance/procedures/change-verification-window.docx",
    references: 10,
  },
  {
    title: "重大业务活动容量保障管理办法",
    categories: ["管理办法", "制度规定"],
    path: "governance/policies/major-event-capacity-assurance.pdf",
    references: 9,
  },
];
const activeCategory = ref("全部文件");
const query = ref("");
const filtered = computed(() =>
  documents.filter(
    (document) =>
      (activeCategory.value === "全部文件" ||
        document.categories.includes(activeCategory.value)) &&
      (!query.value.trim() ||
        `${document.title} ${document.path}`
          .toLowerCase()
          .includes(query.value.trim().toLowerCase())),
  ),
);
</script>

<template>
  <div class="wb-page wb-rules-layout">
    <aside class="wb-card wb-rules-tree">
      <div class="wb-section-head">
        <div>
          <h2>制度与规范</h2>
          <p>按文件类型分类</p>
        </div>
      </div>
      <strong>容量治理制度库</strong
      ><button
        v-for="category in categories"
        :key="category"
        :class="{ active: category === activeCategory }"
        @click="activeCategory = category"
      >
        <span>{{ category }}</span
        ><b>{{
          category === "全部文件"
            ? documents.length
            : documents.filter((document) =>
                document.categories.includes(category),
              ).length
        }}</b>
      </button>
      <p>原页面提供的是制度条目示例，未附实际文件。</p>
    </aside>
    <section class="wb-card wb-rules-content">
      <div class="wb-section-head">
        <div>
          <span class="wb-kicker">GOVERNANCE KNOWLEDGE</span>
          <h2>容量治理制度文件</h2>
          <p>按管理办法、制度规定、技术规范和操作细则检索</p>
        </div>
        <span class="wb-demo-pill">演示目录</span>
      </div>
      <div class="wb-rule-summary">
        <span
          >已展示 <b>{{ documents.length }}</b> 份示例条目</span
        ><span
          >当前筛选 <b>{{ filtered.length }}</b> 份</span
        >
      </div>
      <label class="wb-rules-search"
        ><span>搜索制度</span
        ><input
          v-model="query"
          type="search"
          placeholder="搜索管理办法、制度或规范"
      /></label>
      <div v-if="filtered.length" class="wb-rule-list">
        <article
          v-for="document in filtered"
          :key="document.path"
          class="wb-rule-card"
        >
          <div>
            <h3>《{{ document.title }}》</h3>
            <div class="wb-rule-tags">
              <span v-for="category in document.categories" :key="category">{{
                category
              }}</span>
            </div>
            <small>{{ document.path }}</small>
          </div>
          <span>示例引用 × {{ document.references }}</span>
        </article>
      </div>
      <p v-else class="wb-empty">没有匹配的制度条目。</p>
    </section>
  </div>
</template>
