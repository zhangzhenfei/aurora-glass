<script setup>
import { scrollTokenValue } from "./TokenChip.vue";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Gem,
  Search,
  Sparkles,
  Table2,
  X,
} from "lucide-vue-next";
import { guide } from "../../guide.js";
import { useTheme } from "../../shared/theme.js";
import { copyText, isGradient, notify, resolveTokenValue } from "../../shared/ui.js";
import CopyButton from "../../shared/CopyButton.vue";
import PageHead from "../../shared/PageHead.vue";
import SectionHead from "../../shared/SectionHead.vue";

const { mode, activeTokens: tokens, theme, paletteId } = useTheme();
const isDark = computed(() => mode.value === "dark");

const COLOR_META = {
  bg: { name: "画布与背景", desc: "画布、玻璃和描边随明暗模式切换。" },
  brand: { name: "品牌色", desc: "用于品牌标识、图表主序列与装饰渐变。" },
  gradient: { name: "渐变", desc: "用于主按钮、品牌标识与页面画布背景。" },
  text: { name: "文字与操作", desc: "正文、辅助信息与操作文字使用不同层级的色值。" },
  status: { name: "语义状态", desc: "与图标和文字一起表达反馈，不单靠颜色传意。" },
  line: { name: "焦点与线条", desc: "焦点环和必要边界与背景保持至少 3:1 对比。" },
  binding: { name: "组件语义绑定", desc: "组件引用语义变量，不在组件内硬编码色值。" },
  other: { name: "其他色彩变量", desc: "扩展色彩变量。" },
};

const COLOR_ORDER = ["bg", "brand", "gradient", "text", "status", "line", "binding", "other"];

function isColorToken(key) {
  return key !== "button-radius" && !/^(font|size|leading|weight|space|radius|control|shadow|motion|glass|g[1-4])-/.test(key);
}

function colorGroupId(key) {
  if (key.startsWith("bg-") || key === "panel") return "bg";
  if (key.startsWith("brand-")) return "brand";
  if (key.startsWith("gradient-")) return "gradient";
  if (key.startsWith("text-") || key.startsWith("action-")) return "text";
  if (["success", "warning", "danger", "info"].includes(key)) return "status";
  if (key === "focus" || key === "line") return "line";
  if (["button-bg", "button-text", "field-bg", "field-border", "overlay-scrim"].includes(key)) return "binding";
  return "other";
}

const route = useRoute();
const focus = computed(() => {
  const value = route.query.focus;
  return Array.isArray(value) ? String(value[0] || "") : String(value || "");
});

const filter = ref("");
const copiedKey = ref("");
let copiedTimer = null;
let focusTimer = null;

const entries = computed(() =>
  Object.entries(tokens.value)
    .filter(([key]) => isColorToken(key))
    .map(([key, value]) => ({
      key,
      value: String(value),
      resolved: String(resolveTokenValue(tokens.value, value)),
      group: colorGroupId(key),
    })),
);

const filtered = computed(() => {
  const keyword = filter.value.trim().toLowerCase();
  if (!keyword) return entries.value;
  return entries.value.filter(
    (item) =>
      item.key.toLowerCase().includes(keyword) ||
      item.value.toLowerCase().includes(keyword) ||
      item.resolved.toLowerCase().includes(keyword) ||
      COLOR_META[item.group].name.includes(keyword),
  );
});

const grouped = computed(() =>
  COLOR_ORDER.map((id) => ({
    id,
    ...COLOR_META[id],
    items: filtered.value.filter((item) => item.group === id),
  })).filter((group) => group.items.length > 0),
);

const modes = Array.isArray(guide.modes) ? guide.modes : [];

function modeIcon(id) {
  if (id === "brand") return Gem;
  if (id === "business") return Table2;
  return Sparkles;
}

function modePath(id) {
  if (id === "brand") return "/templates/brand";
  if (id === "business") return "/templates/business-table";
  return "/templates/workbench";
}

function swatchStyle(value) {
  return { background: value };
}

const allColorCss = computed(() => entries.value.map((item) => `--ag-${item.key}: ${item.value};`).join("\n"));

async function handleCopy(item) {
  const ok = await copyText(item.resolved);
  if (ok) {
    copiedKey.value = item.key;
    notify(`已复制 --ag-${item.key}`, "success");
    window.clearTimeout(copiedTimer);
    copiedTimer = window.setTimeout(() => {
      copiedKey.value = "";
    }, 1500);
  } else {
    notify("复制失败，请手动选择文本复制", "danger");
  }
}

function exportColors() {
  const payload = {
    version: guide.version,
    palette: theme.value === "aurora" ? paletteId.value : `aurora-${mode.value}`,
    colors: Object.fromEntries(
      entries.value.map(({ key, value, resolved }) => [`--ag-${key}`, { value, resolved }]),
    ),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "aurora-glass-colors.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  notify(`已导出 ${entries.value.length} 个色彩变量`, "success");
}

function scheduleFocus() {
  const target = focus.value;
  if (!target || typeof window === "undefined") return;
  window.clearTimeout(focusTimer);
  focusTimer = window.setTimeout(() => {
    const node = document.getElementById(`color-${target}`);
    if (!node) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, 80);
}

watch(tokens, () => {
  window.clearTimeout(copiedTimer);
  copiedKey.value = "";
});

watch(
  focus,
  () => {
    nextTick(scheduleFocus);
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.clearTimeout(copiedTimer);
    window.clearTimeout(focusTimer);
  }
});
</script>

<template>
  <div class="color-page page-stack">
    <PageHead
      title="极光色彩"
      :badge="`${entries.length} 个色彩变量`"
      :description="`当前展示${isDark ? '深色' : '浅色'}模式的色彩变量。点击色块复制实际色值，也可复制全部变量或导出 JSON。`"
    >
      <template #eyebrow>
        <Sparkles :size="13" aria-hidden="true" /> FOUNDATIONS · 色彩
      </template>
    </PageHead>

    <section v-if="modes.length" aria-label="应用模式">
      <SectionHead title="应用模式" hint="先确定页面主任务，再选择配色与材质强度" />
      <div class="mode-grid">
        <RouterLink
          v-for="mode in modes"
          :key="mode.id"
          class="mode-card g-card"
          :to="modePath(mode.id)"
        >
          <div class="mode-head">
            <span class="icon-bubble">
              <component :is="modeIcon(mode.id)" :size="17" aria-hidden="true" />
            </span>
            <div>
              <strong>{{ mode.name }}</strong>
              <code>{{ mode.id }}</code>
            </div>
            <ArrowUpRight :size="16" class="mode-arrow" aria-hidden="true" />
          </div>
          <p>{{ mode.rule }}</p>
        </RouterLink>
      </div>
    </section>

    <section aria-label="色彩变量">
      <div class="filter-bar">
        <a-input
          v-model="filter"
          class="foundation-search"
          size="large"
          placeholder="筛选色彩变量，如 text、brand 或 #5D6EFC"
          :input-attrs="{ 'aria-label': '筛选色彩变量', autocomplete: 'off', spellcheck: false }"
        >
          <template #prefix>
            <Search :size="16" aria-hidden="true" />
          </template>
          <template #suffix>
            <a-button
              v-if="filter"
              class="search-clear-btn"
              size="mini"
              aria-label="清除筛选"
              title="清除筛选"
              @click="filter = ''"
            >
              <X :size="14" aria-hidden="true" />
            </a-button>
          </template>
        </a-input>
        <div class="color-tools">
          <span class="filter-count">显示 {{ filtered.length }} / {{ entries.length }} 个变量</span>
          <CopyButton
            :text="allColorCss"
            label="复制全部变量"
            copied-label="已复制"
            toast="已复制全部色彩变量"
          />
          <a-button class="color-export-btn" size="small" @click="exportColors">
            <Download :size="14" aria-hidden="true" />
            <span>导出 JSON</span>
          </a-button>
        </div>
      </div>

      <div v-if="grouped.length === 0" class="empty-box g-card">
        <span class="icon-bubble">
          <Search :size="18" aria-hidden="true" />
        </span>
        <strong>没有匹配「{{ filter }}」的色彩变量</strong>
        <p>可尝试搜索 text、brand、gradient、status 或色值片段。</p>
        <a-button class="empty-clear-btn" size="small" @click="filter = ''">清除筛选</a-button>
      </div>

      <template v-else>
        <div v-for="group in grouped" :key="group.id" class="token-section">
          <SectionHead
            :title="group.name"
            :hint="`${group.items.length} 项 · ${group.desc}`"
          />
          <div class="color-grid">
            <a-button
              v-for="item in group.items"
              :id="`color-${item.key}`"
              :key="item.key"
              class="color-card"
              :class="{ 'is-focus': focus === item.key }"
              :title="`${item.key}: ${item.resolved}`"
              :aria-label="`复制 ${item.key} 色值 ${item.resolved}`"
              @keydown="scrollTokenValue"
              @click="handleCopy(item)"
            >
              <span class="color-swatch" :style="swatchStyle(item.resolved)">
                <span v-if="isGradient(item.resolved)" class="gradient-badge">渐变</span>
              </span>
              <span class="color-info">
                <span class="color-name-row">
                  <strong>{{ item.key }}</strong>
                  <span v-if="copiedKey === item.key" class="copied-mark">
                    <Check :size="12" aria-hidden="true" /> 已复制
                  </span>
                  <Copy v-else :size="13" class="color-copy-icon" aria-hidden="true" />
                </span>
                <code class="color-var">--ag-{{ item.key }}</code>
                <span class="color-value" :class="{ 'scroll-value': isGradient(item.resolved) || item.key === 'overlay-scrim' }">{{ item.resolved }}</span>
              </span>
            </a-button>
          </div>
        </div>
      </template>
    </section>

  </div>
</template>

<style scoped>
.color-page .filter-bar {
  margin-bottom: var(--ag-space-24);
}

.color-tools {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  margin-left: auto;
}

.color-page :deep(.foundation-search.arco-input-wrapper) {
  display: flex;
  align-items: center;
  flex: 0 1 360px;
  gap: var(--ag-space-8);
  width: min(100%, 360px);
  border-width: 1.5px;
  border-radius: 12px;
  cursor: text;
  transition: border-color 140ms ease, box-shadow 140ms ease, background 140ms ease;
}

.color-page :deep(.foundation-search .arco-input-prefix) {
  padding-right: 0;
  color: inherit;
}

.color-page :deep(.foundation-search .arco-input-suffix) {
  padding-left: 0;
  color: inherit;
}

.color-page :deep(.search-clear-btn.arco-btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--ag-text-muted, #52607a);
  font-family: inherit;
  line-height: 1;
  box-shadow: none;
}

.color-page :deep(.search-clear-btn.arco-btn:hover) {
  background: rgba(56, 86, 204, 0.08);
  color: var(--ag-text-primary, #14233f);
  box-shadow: none;
}

.color-page :deep(.color-export-btn.arco-btn),
.color-page :deep(.empty-clear-btn.arco-btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ag-space-4);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.62);
  color: var(--ag-text-secondary, #4b5873);
  box-shadow: none;
  transition: background 140ms ease, color 140ms ease, border-color 140ms ease, transform 100ms ease;
}

.color-page :deep(.color-export-btn.arco-btn:hover),
.color-page :deep(.empty-clear-btn.arco-btn:hover) {
  border-color: rgba(255, 255, 255, 0.96);
  background: #fff;
  color: var(--ag-text-primary, #14233f);
  box-shadow: none;
}

.color-page :deep(.color-export-btn.arco-btn:active),
.color-page :deep(.empty-clear-btn.arco-btn:active) {
  transform: scale(0.97);
}

.color-page :deep(.empty-clear-btn.arco-btn) {
  color: var(--ag-action-blue, #3856cc);
}

.color-page :deep(.color-card.arco-btn) {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--ag-space-8);
  height: auto;
  min-width: 0;
  padding: var(--ag-space-8);
  border: 1px solid var(--ag-g2-border);
  border-radius: 17px;
  background: var(--ag-g2-fill);
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  font-weight: 400;
  line-height: 1.5715;
  text-align: left;
  white-space: normal;
  box-shadow: var(--ag-g2-shadow);
  transition: transform 150ms ease, box-shadow 150ms ease, border-color 150ms ease;
}

.color-page :deep(.color-card.arco-btn:hover) {
  border-color: var(--ag-g4-border);
  background: var(--ag-g2-fill);
  color: inherit;
  transform: translateY(-2px);
  box-shadow: var(--ag-g4-shadow);
}

.color-page :deep(.color-card.arco-btn:active) {
  transform: translateY(0);
}

.color-page :deep(.color-card.is-focus.arco-btn),
.color-page :deep(.color-card.is-focus.arco-btn:hover) {
  border-color: var(--ag-focus);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ag-focus) 16%, transparent), var(--ag-g2-shadow);
}

.color-page :deep(.color-card.arco-btn:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}

@media (max-width: 767px) {
  .color-tools {
    justify-content: flex-start;
    width: 100%;
    margin-left: 0;
  }

  .color-page :deep(.foundation-search.arco-input-wrapper) {
    flex-basis: 100%;
    width: 100%;
  }
}
</style>
