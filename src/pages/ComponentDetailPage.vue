<script setup>
import { scrollTokenValue } from "./foundations/TokenChip.vue";
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Keyboard,
  Sparkles,
  XCircle,
} from "lucide-vue-next";
import { arcoExamples } from "../arcoExamples.js";
import { components } from "../system.js";
import { useTheme } from "../shared/theme.js";
import { groupMeta, iconForComponent } from "../shared/icons.js";
import { copyText, notify, resolveTokenValue } from "../shared/ui.js";
import CodeBlock from "../shared/CodeBlock.vue";
import CopyButton from "../shared/CopyButton.vue";
import SectionHead from "../shared/SectionHead.vue";
import ComponentDemo from "./ComponentDemo.vue";

const { activeTokens } = useTheme();
const props = defineProps({
  id: { type: String, default: "" },
});

const route = useRoute();
const router = useRouter();
const codeTab = ref("html");

const componentId = computed(() => props.id || String(route.params.id || ""));
const component = computed(() => components.find((item) => item.id === componentId.value) || null);
const Icon = computed(() => (component.value ? iconForComponent(component.value.id) : Sparkles));
const group = computed(() => groupMeta(component.value?.group || ""));
const GroupIcon = computed(() => group.value.icon);
const index = computed(() => components.findIndex((item) => item.id === componentId.value));
const prev = computed(() =>
  component.value ? components[(index.value - 1 + components.length) % components.length] : null,
);
const next = computed(() =>
  component.value ? components[(index.value + 1) % components.length] : null,
);
const siblings = computed(() =>
  component.value
    ? components.filter(
        (item) => item.group === component.value.group && item.id !== component.value.id,
      )
    : [],
);
const arcoExample = computed(() => arcoExamples[componentId.value] || null);
const headerCopyText = computed(() => {
  if (codeTab.value === "arco" && arcoExample.value) {
    return `${arcoExample.value.template}\n\n${arcoExample.value.script}`;
  }
  return component.value?.example || "";
});
const backLocation = computed(() =>
  component.value
    ? { name: "components-group", params: { group: component.value.group } }
    : { name: "components-index" },
);
const backHref = computed(() => router.resolve(backLocation.value).href);

watch(componentId, () => {
  codeTab.value = "html";
});

function componentHref(id) {
  return router.resolve({ name: "component-detail", params: { id } }).href;
}

function goBack() {
  router.push(backLocation.value);
}

function goComponent(id) {
  router.push({ name: "component-detail", params: { id } });
}

function resolveValue(name) {
  const raw = activeTokens.value[name];
  if (raw === undefined) return "";
  return String(resolveTokenValue(activeTokens.value, raw));
}

function varTitle(name) {
  const value = resolveValue(name);
  return value ? `${name}: ${value}` : name;
}

async function copyVar(name) {
  const reference = `--ag-${name}`;
  const ok = await copyText(reference);
  notify(ok ? `已复制 ${reference}` : "复制失败，请手动复制", ok ? "success" : "danger");
}
</script>

<template>
  <div v-if="component" class="page-stack detail-page">
    <div class="detail-back-row">
      <a class="link-btn" :href="backHref" @click.prevent="goBack">
        <ArrowLeft :size="15" /> 返回{{ component.group }}
      </a>
      <span class="detail-id">组件 ID · {{ component.id }}</span>
    </div>

    <header class="detail-head">
      <span class="component-icon component-icon-lg">
        <component :is="Icon" :size="24" :stroke-width="1.8" />
      </span>
      <div class="detail-head-copy">
        <div class="page-title-row">
          <h1>{{ component.name }}</h1>
          <span class="pill pill-soft">
            <component :is="GroupIcon" :size="13" /> {{ component.group }}
          </span>
        </div>
        <p class="page-desc">{{ component.use }}</p>
      </div>
      <div class="page-head-actions">
        <CopyButton
          :text="headerCopyText"
          :label="codeTab === 'arco' ? '复制 Arco 示例' : '复制示例代码'"
          :toast="codeTab === 'arco' ? '已复制 Arco Vue 示例' : '已复制示例代码'"
          size="small"
        />
      </div>
    </header>

    <div class="detail-grid">
      <section class="demo-panel g-card" :aria-label="`${component.name} 交互预览`">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">
              <Sparkles :size="14" /> 交互预览
            </span>
            <strong>真实可操作示例</strong>
          </div>
          <span class="pill pill-success">Live · Arco</span>
        </div>
        <div class="demo-panel-body">
          <ComponentDemo :id="component.id" :key="component.id" />
        </div>
      </section>

      <aside class="rule-panel" :aria-label="`${component.name} 使用规范`">
        <div class="rule-card rule-use g-card">
          <div class="rule-title">
            <CheckCircle2 :size="17" />
            <strong>适用场景</strong>
          </div>
          <p>{{ component.use }}</p>
        </div>
        <div class="rule-card rule-avoid g-card">
          <div class="rule-title">
            <XCircle :size="17" />
            <strong>避免用法</strong>
          </div>
          <p>{{ component.avoid }}</p>
        </div>
        <div class="rule-card g-card">
          <div class="rule-title">
            <span class="rule-dot" />
            <strong>交互状态</strong>
          </div>
          <div class="chip-row">
            <span v-for="state in component.states" :key="state" class="pill">{{ state }}</span>
          </div>
        </div>
        <div class="rule-card g-card">
          <div class="rule-title">
            <Keyboard :size="17" />
            <strong>键盘与读屏</strong>
          </div>
          <p>{{ component.keyboard }}</p>
        </div>
        <div class="rule-card g-card">
          <div class="rule-title">
            <code class="rule-code-icon">var</code>
            <strong>关联变量</strong>
            <span class="rule-count">{{ component.vars.length }}</span>
          </div>
          <div class="var-list">
            <a-button
              v-for="name in component.vars"
              :key="name"
              type="text"
              size="medium"
              class="var-chip"
              :title="varTitle(name)"
              @keydown="scrollTokenValue"
              @click="copyVar(name)"
            >
              <code>--ag-{{ name }}</code>
              <span v-if="resolveValue(name)" :class="{ 'scroll-value': /^(g[1-4]-(fill|border|shadow)|shadow-|gradient-)/.test(name) }">
                {{ resolveValue(name) }}
              </span>
              <Copy :size="12" aria-hidden="true" />
            </a-button>
          </div>
        </div>
        <div v-if="siblings.length" class="rule-card g-card">
          <div class="rule-title">
            <component :is="GroupIcon" :size="17" />
            <strong>同组组件</strong>
          </div>
          <div class="chip-row">
            <a
              v-for="item in siblings"
              :key="item.id"
              class="pill pill-link"
              :href="componentHref(item.id)"
              @click.prevent="goComponent(item.id)"
            >
              {{ item.name }}
            </a>
          </div>
        </div>
      </aside>
    </div>

    <section class="detail-code-section" aria-label="示例代码">
      <SectionHead title="示例代码" hint="预览用 Arco，接入不限框架；默认 HTML" />
      <a-tabs v-model:active-key="codeTab" class="code-tabs" lazy-load>
        <a-tab-pane key="html" title="HTML 示例">
          <CodeBlock
            :code="component.example"
            :title="`${component.name} · ${component.id}.html`"
            language="html"
            :max-height="360"
            copy-toast="已复制示例代码"
          />
        </a-tab-pane>
        <a-tab-pane key="arco" title="Arco Vue 示例">
          <div v-if="arcoExample" class="arco-example">
            <div class="arco-example-meta">
              <span class="pill pill-soft">{{ arcoExample.name }}</span>
              <code>{{ arcoExample.package }}</code>
            </div>
            <div class="arco-example-grid">
              <CodeBlock
                :code="arcoExample.template"
                :title="`${component.name} · template`"
                language="vue"
                :max-height="320"
                copy-toast="已复制 Arco template"
              />
              <CodeBlock
                :code="arcoExample.script"
                :title="`${component.name} · script setup`"
                language="javascript"
                :max-height="320"
                copy-toast="已复制 Arco script"
              />
            </div>
            <div class="arco-example-notes ag-solid">
              <strong>实现说明</strong>
              <p>{{ arcoExample.notes }}</p>
            </div>
            <div class="arco-theme-map ag-solid">
              <strong>主题映射</strong>
              <div class="chip-row">
                <code v-for="item in arcoExample.themeVars" :key="item">{{ item }}</code>
              </div>
            </div>
          </div>
        </a-tab-pane>
      </a-tabs>
    </section>

    <nav class="prev-next-nav" aria-label="相邻组件">
      <a
        class="prev-next-card g-card"
        :href="componentHref(prev.id)"
        @click.prevent="goComponent(prev.id)"
      >
        <ArrowLeft :size="17" />
        <div>
          <span>上一个组件</span>
          <strong>{{ prev.name }}</strong>
        </div>
      </a>
      <a
        class="prev-next-card prev-next-next g-card"
        :href="componentHref(next.id)"
        @click.prevent="goComponent(next.id)"
      >
        <div>
          <span>下一个组件</span>
          <strong>{{ next.name }}</strong>
        </div>
        <ArrowRight :size="17" />
      </a>
    </nav>
  </div>

  <div v-else class="not-found g-card">
    <span class="icon-bubble"><Sparkles :size="20" /></span>
    <h1>没有找到这个组件</h1>
    <p>该组件可能已更名，可从组件总览继续浏览。</p>
    <a-button type="primary" size="medium" @click="router.push({ name: 'components-index' })">返回组件库</a-button>
  </div>
</template>

<style scoped>
.detail-page :deep(.copy-btn.arco-btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ag-space-4);
  border-color: rgba(255, 255, 255, 0.9);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.62);
  color: var(--ag-text-secondary, #4b5873);
  box-shadow: none;
}

.detail-page :deep(.copy-btn.arco-btn:hover) {
  border-color: rgba(255, 255, 255, 0.96);
  background: #fff;
  color: var(--ag-text-primary, #14233f);
}

.detail-page :deep(.var-chip.arco-btn) {
  max-width: 100%;
  margin: 0;
  border-color: var(--ag-line-soft);
  border-radius: 7px;
  background: var(--ag-surface-milk);
  color: var(--ag-text-secondary);
  box-shadow: none;
}

.detail-page :deep(.var-chip.arco-btn:hover) {
  border-color: var(--ag-line);
  background: var(--ag-surface-white);
  color: var(--ag-text-primary);
  box-shadow: none;
}

.detail-page .var-chip code {
  color: var(--ag-action-blue, #3856cc);
  overflow-wrap: anywhere;
  white-space: normal;
}

.detail-page .var-chip span {
  color: var(--ag-text-primary);
  font-family: var(--ag-font-mono);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  font-weight: 500;
  overflow-wrap: anywhere;
  white-space: normal;
}

.detail-page .var-chip svg {
  flex: none;
  opacity: 0.55;
}

.detail-code-section {
  min-width: 0;
}

.code-tabs {
  margin-top: var(--ag-space-4);
}

.code-tabs :deep(.arco-tabs-content) {
  padding-top: var(--ag-space-8);
}

.arco-example {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  min-width: 0;
}

.arco-example-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.arco-example-meta code {
  padding: var(--ag-space-4) var(--ag-space-8);
  border-radius: 7px;
  background: rgba(93, 110, 252, 0.1);
  color: var(--ag-action-blue, #3856cc);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  overflow-wrap: anywhere;
}

.arco-example-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ag-space-8);
  align-items: start;
}

.arco-example-grid > * {
  min-width: 0;
}

.arco-example-notes,
.arco-theme-map {
  padding: var(--ag-space-8) var(--ag-space-16);
  border-radius: 14px;
  border: 1px solid var(--ag-line-soft);
}

.arco-example-notes strong,
.arco-theme-map strong {
  display: block;
  margin-bottom: var(--ag-space-4);
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-body);
  font-weight: 600;
}

.arco-example-notes p {
  margin: 0;
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

.arco-theme-map code {
  padding: var(--ag-space-4) var(--ag-space-8);
  border-radius: 7px;
  border: 1px solid rgba(115, 127, 154, 0.16);
  background: rgba(255, 255, 255, 0.64);
  color: var(--ag-text-secondary, #4b5873);
  font-family: var(--ag-font-mono);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  overflow-wrap: anywhere;
}

.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ag-space-8);
  padding: var(--ag-space-32) var(--ag-space-24);
  text-align: center;
}

.not-found h1 {
  margin: 0;
  font-size: var(--ag-size-heading);
}

.not-found p {
  margin: 0 0 var(--ag-space-8);
  color: var(--ag-text-secondary, #4b5873);
}

@media (max-width: 991px) {
  .arco-example-grid {
    grid-template-columns: 1fr;
  }
}
</style>
