<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useTheme } from "../../shared/theme.js";
import { Braces, Layers, Sparkles } from "lucide-vue-next";

const { activeMaterials } = useTheme();
const panel = computed(() => activeMaterials.value.find((item) => item.id === "G2"));
const tabs = [
  { id: "overview", label: "概览", icon: Layers },
  { id: "material", label: "材质", icon: Sparkles },
  { id: "tokens", label: "变量", icon: Braces },
];
const active = ref("overview");
const tabsRef = ref(null);
const keys = tabs.map((tab) => tab.id);

function tabRoot() {
  return tabsRef.value?.$el || tabsRef.value || null;
}

function syncA11y() {
  const root = tabRoot();
  if (!root) return;
  const list = root.querySelector(".arco-tabs-nav-tab-list");
  if (list) list.setAttribute("role", "tablist");
  const tabNodes = [...root.querySelectorAll(".arco-tabs-tab")];
  tabNodes.forEach((node, index) => {
    const tab = tabs[index];
    if (!tab) return;
    node.id = `demo-tab-${tab.id}`;
    node.setAttribute("role", "tab");
    node.setAttribute("aria-selected", String(active.value === tab.id));
    node.setAttribute("aria-controls", `demo-panel-${tab.id}`);
    node.tabIndex = active.value === tab.id ? 0 : -1;
  });
  const panes = [...root.querySelectorAll(".arco-tabs-content-item")];
  panes.forEach((node, index) => {
    const tab = tabs[index];
    if (!tab) return;
    node.id = `demo-panel-${tab.id}`;
    node.setAttribute("role", "tabpanel");
    node.setAttribute("aria-labelledby", `demo-tab-${tab.id}`);
    node.setAttribute("aria-hidden", String(active.value !== tab.id));
  });
}

function focusTab(index) {
  nextTick(() => {
    tabRoot()?.querySelectorAll(".arco-tabs-tab")[index]?.focus();
  });
}

function handleKeydown(event) {
  if (!event.target.closest?.(".arco-tabs-tab")) return;
  const current = keys.indexOf(active.value);
  let next = current;
  if (event.key === "ArrowRight") next = (current + 1) % keys.length;
  else if (event.key === "ArrowLeft") next = (current - 1 + keys.length) % keys.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = keys.length - 1;
  else return;
  event.preventDefault();
  active.value = keys[next];
  focusTab(next);
}

onMounted(() => nextTick(syncA11y));
watch(active, () => nextTick(syncA11y));
</script>

<template>
  <div class="demo">
    <a-tabs
      ref="tabsRef"
      v-model:active-key="active"
      class="demo-arco-tabs"
      lazy-load
      aria-label="材质信息"
      @keydown="handleKeydown"
    >
      <a-tab-pane v-for="tab in tabs" :key="tab.id" :title="tab.label">
        <template #title>
          <span class="demo-tab-title">
            <component :is="tab.icon" :size="15" aria-hidden="true" />
            {{ tab.label }}
          </span>
        </template>
        <div v-if="active === tab.id" class="tab-panel">
          <div v-if="tab.id === 'overview'" class="tab-panel-inner">
            <strong>G2 内容面板</strong>
            <p>用于生成区、设置卡片与短内容。重复列表共用一个面板，避免嵌套模糊叠加。</p>
            <div class="chip-row">
              <span class="pill">填充 {{ panel.fill }}%</span>
              <span class="pill">模糊 {{ panel.blur }}px</span>
              <span class="pill">圆角 {{ panel.radius }}px</span>
            </div>
          </div>
          <div v-else-if="tab.id === 'material'" class="tab-panel-inner">
            <strong>四层材质关系</strong>
            <div class="tab-swatches">
              <span
                v-for="material in activeMaterials"
                :key="material.id"
                class="tab-swatch"
                :style="{ background: `var(--ag-${material.id.toLowerCase()}-fill)`, borderColor: `var(--ag-${material.id.toLowerCase()}-border)` }"
              >
                {{ material.id }} {{ material.name }} · {{ material.fill }}%
              </span>
            </div>
          </div>
          <div v-else class="tab-panel-inner">
            <strong>推荐引用变量</strong>
            <div class="chip-row">
              <code v-for="key in ['g2-fill', 'g2-blur', 'g2-border', 'g2-shadow']" :key="key" class="inline-code">
                --ag-{{ key }}
              </code>
            </div>
          </div>
        </div>
      </a-tab-pane>
    </a-tabs>
    <div class="demo-foot">
      <span class="demo-note">← → Home End 切换标签页</span>
    </div>
  </div>
</template>

<style scoped>
.demo-tab-title {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-4);
}

.demo-arco-tabs :deep(.arco-tabs-nav) {
  margin-bottom: 0;
}

.demo-arco-tabs :deep(.arco-tabs-content) {
  padding-top: 0;
}

.demo-arco-tabs :deep(.arco-tabs-tab:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}

.demo-arco-tabs .tab-panel {
  margin-top: var(--ag-space-8);
}
</style>
