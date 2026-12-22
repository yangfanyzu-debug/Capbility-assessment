<script>
/**
 * 轻量 JSON 树查看器（替代 vue-json-viewer，适配 Vue 3 + 容量工作台配色）
 * 用法与原先保持一致：<json-viewer :value="obj" :expand-depth="2" :show-array-index="false" :boxed="false" />
 */
import { defineComponent, h, ref, computed } from "vue";

const JsonNode = defineComponent({
  name: "JsonNode",
  props: {
    value: { type: null, default: null },
    nodeKey: { type: String, default: null },
    depth: { type: Number, default: 0 },
    expandDepth: { type: Number, default: 2 },
    showArrayIndex: { type: Boolean, default: true },
  },
  setup(props) {
    const open = ref(props.depth < props.expandDepth);
    const isArray = computed(() => Array.isArray(props.value));
    const expandable = computed(
      () => props.value !== null && typeof props.value === "object",
    );
    const entries = computed(() => {
      if (Array.isArray(props.value)) {
        return props.value.map((item, index) => [String(index), item]);
      }
      if (expandable.value) return Object.entries(props.value);
      return [];
    });
    const typeOf = (value) => {
      if (value === null) return "null";
      if (Array.isArray(value)) return "array";
      return typeof value;
    };
    const summary = computed(() =>
      isArray.value
        ? `Array(${props.value.length})`
        : `Object {${Object.keys(props.value || {}).length}}`,
    );
    return () => {
      const row = [];
      if (expandable.value) {
        row.push(
          h(
            "button",
            {
              type: "button",
              class: "sp-json__toggle",
              "aria-label": open.value ? "折叠" : "展开",
              onClick: () => {
                open.value = !open.value;
              },
            },
            open.value ? "▾" : "▸",
          ),
        );
      } else {
        row.push(h("span", { class: "sp-json__spacer" }));
      }
      if (props.nodeKey !== null) {
        row.push(h("span", { class: "sp-json__key" }, props.nodeKey));
        row.push(h("span", { class: "sp-json__colon" }, ": "));
      }
      if (!expandable.value) {
        row.push(
          h(
            "span",
            { class: ["sp-json__primitive", "is-" + typeOf(props.value)] },
            JSON.stringify(props.value),
          ),
        );
      } else {
        const [openBrace, closeBrace] = isArray.value ? ["[", "]"] : ["{", "}"];
        row.push(h("span", { class: "sp-json__brace" }, openBrace));
        if (!open.value) {
          row.push(h("span", { class: "sp-json__summary" }, summary.value));
          row.push(h("span", { class: "sp-json__brace" }, closeBrace));
        }
      }
      const out = [h("div", { class: "sp-json__row" }, row)];
      if (expandable.value && open.value) {
        const children = entries.value.map(([key, child]) =>
          h(
            "li",
            { class: "sp-json__item", key: key },
            h(JsonNode, {
              value: child,
              nodeKey: isArray.value && !props.showArrayIndex ? null : key,
              depth: props.depth + 1,
              expandDepth: props.expandDepth,
              showArrayIndex: props.showArrayIndex,
              isArrayItem: isArray.value,
            }),
          ),
        );
        out.push(h("ul", { class: "sp-json__children" }, children));
        out.push(
          h("div", { class: "sp-json__close" }, isArray.value ? "]" : "}"),
        );
      }
      return h("div", { class: "sp-json__node" }, out);
    };
  },
});

export default {
  name: "SpJsonViewer",
  props: {
    value: { type: null, default: null },
    expandDepth: { type: Number, default: 2 },
    showArrayIndex: { type: Boolean, default: true },
    boxed: { type: Boolean, default: false },
  },
  setup(props) {
    return () =>
      h(
        "div",
        { class: ["sp-json", { "is-boxed": props.boxed }] },
        h(JsonNode, {
          value: props.value,
          nodeKey: null,
          depth: 0,
          expandDepth: props.expandDepth,
          showArrayIndex: props.showArrayIndex,
        }),
      );
  },
};
</script>
