<script setup>
import { computed, ref, watch } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Component,
  Download,
  MousePointerClick,
  Sparkles,
} from "lucide-vue-next";
import { components, tokens } from "../system.js";
import { useTheme } from "../shared/theme.js";
import { iconForComponent } from "../shared/icons.js";
import { glassCss, glassStyle, isGradient, resolveTokenValue } from "../shared/ui.js";
import cssSizes from "../shared/cssSizes.json";
import CopyButton from "../shared/CopyButton.vue";
import SectionHead from "../shared/SectionHead.vue";
import ComponentDemo from "./ComponentDemo.vue";

const route = useRoute();
const router = useRouter();
const { activeMaterials: materials, activeTokens, palettes } = useTheme();

const selectedId = ref("G2");
const material = computed(
  () =>
    materials.value.find((item) => item.id === selectedId.value) ||
    materials.value.find((item) => item.id === "G2") ||
    materials.value[0],
);

watch(
  () => route.query.material,
  (value) => {
    const id = Array.isArray(value) ? value[0] : value;
    selectedId.value = materials.value.some((item) => item.id === id) ? id : "G2";
  },
  { immediate: true },
);

function selectMaterial(id) {
  if (!materials.value.some((item) => item.id === id)) return;
  selectedId.value = id;
  if (route.query.material === id) return;
  router.replace({ path: route.path, query: { ...route.query, material: id } });
}

const materialCss = () => glassCss(material.value);

const componentCount = components.length;
const paletteCount = palettes.length;
const tokenCount = Object.keys(tokens).length;

const colorSwatches = computed(() =>
  ["bg-blue", "bg-lilac", "brand-blue", "brand-purple"]
    .map((key) => activeTokens.value[key])
    .filter(Boolean)
    .map((value) => String(resolveTokenValue(activeTokens.value, String(value))))
    .map((value) => (isGradient(value) ? { backgroundImage: value } : { backgroundColor: value })),
);

const spacingScale = ["space-4", "space-8", "space-16", "space-24"].map((key) => ({
  key,
  size: tokens[key],
}));

const aiBars = [42, 64, 50, 78, 94];
const tableRows = [
  { key: "row-1", tone: "done", checked: true },
  { key: "row-2", tone: "doing", checked: false },
  { key: "row-3", tone: "wait", checked: false },
];

const demoIds = ["button", "input", "switch"];
const demoOptions = computed(() =>
  demoIds.map((id) => components.find((item) => item.id === id)).filter(Boolean),
);
const activeDemoId = ref("button");
const activeDemo = computed(
  () => demoOptions.value.find((item) => item.id === activeDemoId.value) || demoOptions.value[0],
);
const activeDemoIcon = computed(() =>
  activeDemo.value ? iconForComponent(activeDemo.value.id) : Component,
);
</script>

<template>
  <div class="page-stack overview-page">
    <header class="page-head">
      <div class="page-head-copy">
        <h1>Aurora Glass <span class="title-gradient">极光玻璃</span></h1>
        <p class="page-desc">
          <span class="desc-lead">跨框架 Web 设计系统</span>
          <span class="desc-stats">
            <span class="desc-stat">{{ componentCount }} 个组件</span>
            <span class="desc-stat">{{ paletteCount }} 套配色</span>
            <span class="desc-stat">{{ tokenCount }} 个设计变量</span>
          </span>
          <span class="desc-size">
            通用 CSS 约 <span class="size-nowrap">{{ cssSizes.glass.gzip }} KiB</span>（gzip）· 无需额外 JS
          </span>
        </p>
      </div>
      <div class="page-head-actions">
        <a-button type="primary" @click="router.push('/components')">
          <template #icon><Component :size="16" /></template>组件库
        </a-button>
        <a-button @click="router.push('/resources/download')">
          <template #icon><Download :size="16" /></template>资源下载
        </a-button>
      </div>
    </header>

    <div class="overview-hero">
      <section class="stage" aria-label="玻璃材质预览">
        <div class="stage-sheen" aria-hidden="true" />
        <div class="glass-preview" :style="glassStyle(material)">
          <div class="gp-info" aria-live="polite">
            <h2>{{ material.id }} · {{ material.name }}</h2>
            <p class="gp-use">{{ material.use }}</p>
            <dl class="gp-params">
              <div><dt>填充</dt><dd>{{ material.fill }}%</dd></div>
              <div><dt>模糊</dt><dd>{{ material.blur }}px</dd></div>
              <div><dt>描边</dt><dd>{{ material.border }}%</dd></div>
            </dl>
          </div>
          <div class="gp-foot">
            <a-radio-group
              :model-value="selectedId"
              type="button"
              size="small"
              class="gp-materials"
              aria-label="选择玻璃材质"
              @update:model-value="selectMaterial"
            >
              <a-radio v-for="item in materials" :key="item.id" :value="item.id">{{ item.id }}</a-radio>
            </a-radio-group>
            <div class="gp-actions">
              <CopyButton
                :text="materialCss"
                label="复制 CSS"
                copied-label="已复制"
                toast="已复制当前材质 CSS"
                size="small"
              />
              <RouterLink class="gp-link" to="/foundations/material">
                材质规范
                <ArrowRight :size="14" aria-hidden="true" />
              </RouterLink>
            </div>
          </div>
        </div>
      </section>

      <aside class="spec-card g-card" aria-label="设计规范">
        <div class="spec-head">
          <h2>设计规范</h2>
        </div>
        <div class="spec-list">
          <RouterLink class="spec-link" to="/foundations/color">
            <span class="spec-sample" aria-hidden="true">
              <span
                v-for="(swatchStyle, swatchIndex) in colorSwatches"
                :key="`swatch-${swatchIndex}`"
                class="spec-swatch"
                :style="swatchStyle"
              />
            </span>
            <span class="spec-copy">
              <strong>色彩</strong>
              <span>品牌色、文字与状态色</span>
            </span>
            <ChevronRight class="spec-arrow" :size="14" aria-hidden="true" />
          </RouterLink>
          <RouterLink class="spec-link" to="/foundations/type">
            <span class="spec-sample" aria-hidden="true">
              <span class="spec-aa">Aa</span>
            </span>
            <span class="spec-copy">
              <strong>排版</strong>
              <span>正文 14/22 · 标题 16/24</span>
            </span>
            <ChevronRight class="spec-arrow" :size="14" aria-hidden="true" />
          </RouterLink>
          <RouterLink class="spec-link" to="/foundations/layout">
            <span class="spec-sample spec-spacing" aria-hidden="true">
              <span
                v-for="item in spacingScale"
                :key="item.key"
                class="spec-space-bar"
                :style="{ height: item.size }"
              />
            </span>
            <span class="spec-copy">
              <strong>间距布局</strong>
              <span>4px 基准 · 24 栏栅格</span>
            </span>
            <ChevronRight class="spec-arrow" :size="14" aria-hidden="true" />
          </RouterLink>
          <RouterLink class="spec-link" to="/foundations/icon-motion">
            <span class="spec-sample spec-icons" aria-hidden="true">
              <Sparkles :size="14" :stroke-width="1.8" />
              <MousePointerClick :size="14" :stroke-width="1.8" />
              <ArrowRight :size="14" :stroke-width="1.8" />
            </span>
            <span class="spec-copy">
              <strong>图标与动效</strong>
              <span>Lucide 图标与交互动效</span>
            </span>
            <ChevronRight class="spec-arrow" :size="14" aria-hidden="true" />
          </RouterLink>
        </div>
      </aside>
    </div>

    <section aria-label="场景模板">
      <SectionHead title="场景模板" hint="三套可直接复用的页面" />
      <div class="scene-grid">
        <RouterLink
          class="scene-card g-card"
          :to="{ path: '/templates/workbench', query: { material: selectedId } }"
          aria-label="打开 AI 工作台模板"
        >
          <div class="scene-preview scene-ai template-ai" aria-hidden="true">
            <div class="scene-ai-panel g-card">
              <span class="scene-ai-icon"><Sparkles :size="14" :stroke-width="2" /></span>
              <div class="scene-ai-lines">
                <span class="is-strong" />
                <span />
                <span class="is-short" />
              </div>
              <span class="scene-ai-cta" />
            </div>
            <div class="scene-ai-chart g-card">
              <span
                v-for="(barHeight, barIndex) in aiBars"
                :key="`ai-bar-${barIndex}`"
                class="scene-ai-bar"
                :style="{ height: `${barHeight}%` }"
              />
            </div>
          </div>
          <div class="scene-meta">
            <div class="scene-meta-copy">
              <strong>AI 工作台</strong>
              <span>按需求生成三套设计方案</span>
            </div>
            <span class="scene-arrow" aria-hidden="true"><ArrowUpRight :size="15" /></span>
          </div>
        </RouterLink>

        <RouterLink
          class="scene-card g-card"
          to="/templates/business-table"
          aria-label="打开业务表格模板"
        >
          <div class="scene-preview scene-table-preview" aria-hidden="true">
            <div class="scene-table-head">
              <span class="scene-check" />
              <span class="scene-table-bar is-head" />
              <span class="scene-table-pill" />
              <span class="scene-table-bar is-head" />
            </div>
            <div v-for="row in tableRows" :key="row.key" class="scene-table-row">
              <span class="scene-check" :class="{ 'is-on': row.checked }" />
              <span class="scene-table-bar" />
              <span class="scene-status" :class="`is-${row.tone}`" />
              <span class="scene-table-bar is-value" />
            </div>
          </div>
          <div class="scene-meta">
            <div class="scene-meta-copy">
              <strong>业务表格</strong>
              <span>筛选任务，批量更新状态</span>
            </div>
            <span class="scene-arrow" aria-hidden="true"><ArrowUpRight :size="15" /></span>
          </div>
        </RouterLink>

        <RouterLink class="scene-card g-card" to="/templates/brand" aria-label="打开品牌展示模板">
          <div class="scene-preview scene-brand template-brand" aria-hidden="true">
            <span class="brand-mark"><Sparkles :size="18" :stroke-width="2.1" /></span>
            <div class="scene-brand-lines">
              <span class="is-title" />
              <span class="is-short" />
            </div>
            <span class="scene-brand-aa">Aa</span>
          </div>
          <div class="scene-meta">
            <div class="scene-meta-copy">
              <strong>品牌展示</strong>
              <span>查看品牌首屏与色板</span>
            </div>
            <span class="scene-arrow" aria-hidden="true"><ArrowUpRight :size="15" /></span>
          </div>
        </RouterLink>
      </div>
    </section>

    <section aria-label="组件体验">
      <SectionHead title="组件体验" hint="试用组件并查看示例代码" />
      <div class="demo-shell g-card">
        <div class="demo-main">
          <div class="demo-tabs">
            <a-radio-group
              v-model="activeDemoId"
              type="button"
              size="small"
              class="demo-options"
              aria-label="选择演示组件"
            >
              <a-radio v-for="item in demoOptions" :key="item.id" :value="item.id">{{ item.name }}</a-radio>
            </a-radio-group>
          </div>
          <div class="demo-body">
            <ComponentDemo :id="activeDemo.id" :key="activeDemo.id" />
          </div>
        </div>
        <aside class="demo-side" :aria-label="`${activeDemo.name}说明`">
          <div class="demo-side-head">
            <span class="icon-bubble" aria-hidden="true">
              <component :is="activeDemoIcon" :size="18" :stroke-width="1.8" />
            </span>
            <div class="demo-side-title">
              <strong>{{ activeDemo.name }}</strong>
              <span>components/{{ activeDemo.id }}</span>
            </div>
          </div>
          <p>{{ activeDemo.use }}</p>
          <RouterLink
            class="demo-code-link"
            :to="{ name: 'component-detail', params: { id: activeDemo.id } }"
            :aria-label="`查看${activeDemo.name}代码`"
          >
            查看代码
            <ArrowRight :size="14" aria-hidden="true" />
          </RouterLink>
        </aside>
      </div>
    </section>
  </div>
</template>

<style scoped>
.stage {
  background-image: url('/aurora.webp');
}

.page-desc {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--ag-space-4) var(--ag-space-16);
}

.desc-stats {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--ag-space-4) var(--ag-space-16);
}

.desc-stat {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.size-nowrap {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.overview-hero {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: var(--ag-space-16);
  align-items: stretch;
}

.overview-hero .stage {
  min-height: 300px;
  padding: var(--ag-space-16);
}

.glass-preview {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  width: min(100%, 540px);
  padding: var(--ag-space-16);
  color: var(--ag-text-primary);
  text-align: left;
}

.glass-preview h2 {
  margin: 0;
  color: var(--ag-text-primary);
  font-size: var(--ag-size-subheading);
  font-weight: var(--ag-weight-subheading);
  line-height: var(--ag-leading-subheading);
}

.gp-info {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-4);
  min-width: 0;
}

.gp-use {
  margin: 0;
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  text-wrap: balance;
}

.gp-params {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ag-space-4) var(--ag-space-16);
  margin: var(--ag-space-4) 0 0;
}

.gp-params > div {
  display: inline-flex;
  align-items: baseline;
  gap: var(--ag-space-4);
  white-space: nowrap;
}

.gp-params dt {
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.gp-params dd {
  margin: 0;
  color: var(--ag-text-primary);
  font-size: var(--ag-size-body);
  font-weight: 500;
  line-height: var(--ag-leading-body);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.gp-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  margin-top: var(--ag-space-4);
}

.gp-materials {
  flex-wrap: wrap;
  max-width: 100%;
}

.gp-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ag-space-8);
}

.gp-link,
.demo-code-link {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-4);
  font-size: var(--ag-size-body);
  font-weight: 600;
  line-height: var(--ag-leading-body);
  white-space: nowrap;
}

.gp-link {
  color: var(--ag-text-primary);
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, currentColor 42%, transparent);
  text-underline-offset: 3px;
}

.gp-link:hover {
  text-decoration-color: currentColor;
}

.demo-code-link {
  color: var(--ag-action-blue);
  text-decoration: none;
}

.demo-code-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.spec-card {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  min-width: 0;
  padding: var(--ag-space-16);
}

.spec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  padding: 0 var(--ag-space-4);
}

.spec-head h2 {
  margin: 0;
  color: var(--ag-text-primary);
  font-size: var(--ag-size-subheading);
  font-weight: var(--ag-weight-subheading);
  line-height: var(--ag-leading-subheading);
}

.spec-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--ag-space-4);
}

.spec-link {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) 14px;
  align-items: center;
  gap: var(--ag-space-8);
  padding: var(--ag-space-4);
  border-radius: var(--ag-radius-md);
  color: inherit;
  text-decoration: none;
  transition: background 140ms ease;
}

.spec-link:hover {
  background: var(--ag-surface-milk);
}

.spec-link:hover .spec-arrow {
  color: var(--ag-action-blue);
}

.spec-sample {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--ag-space-4);
  width: 64px;
  height: 36px;
  padding: var(--ag-space-4);
  overflow: hidden;
  border-radius: var(--ag-radius-sm);
  border: 1px solid var(--ag-line-soft);
  background: var(--ag-surface-milk);
}

.spec-swatch {
  width: 10px;
  height: 10px;
  flex: none;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--ag-line-soft);
}

.spec-aa {
  color: var(--ag-text-primary);
  font-size: var(--ag-size-heading);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1;
}

.spec-spacing {
  align-items: flex-end;
}

.spec-space-bar {
  display: block;
  width: 6px;
  flex: none;
  border-radius: 999px 999px 2px 2px;
  background: var(--ag-action-blue);
}

.spec-icons {
  color: var(--ag-action-blue);
}

.spec-icons :deep(svg) {
  flex: none;
}

.spec-copy {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-4);
  min-width: 0;
}

.spec-copy strong {
  color: var(--ag-text-primary);
  font-size: var(--ag-size-subheading);
  font-weight: 500;
  line-height: var(--ag-leading-subheading);
}

.spec-copy span {
  color: var(--ag-text-muted);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.spec-arrow {
  flex: none;
  color: var(--ag-text-muted);
  transition: color 140ms ease;
}

.scene-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--ag-space-16);
  align-items: stretch;
}

.scene-card {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  min-width: 0;
  padding: var(--ag-space-8) var(--ag-space-8) var(--ag-space-16);
  color: inherit;
  text-decoration: none;
  transition: transform 180ms var(--ag-motion-ease), border-color 140ms ease;
}

.scene-card:hover {
  transform: translateY(-1px);
  border-color: var(--ag-line-strong);
}

.scene-preview {
  position: relative;
  height: 156px;
  overflow: hidden;
  border-radius: var(--ag-radius-md);
  border: 1px solid var(--ag-g2-border);
  background-position: center;
  background-size: cover;
  isolation: isolate;
}

.scene-ai {
  display: flex;
  align-items: stretch;
  gap: var(--ag-space-8);
  padding: var(--ag-space-16);
  background-image: url('/aurora.webp');
  background-position: center 38%;
}

.scene-ai-panel,
.scene-ai-chart {
  border-radius: var(--ag-radius-md);
}

.scene-ai-panel {
  flex: 1.15;
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  min-width: 0;
  padding: var(--ag-space-8);
}

.scene-ai-icon {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: var(--ag-radius-xs);
  color: var(--ag-action-blue);
  background: color-mix(in srgb, var(--ag-action-blue) 12%, transparent);
}

.scene-ai-lines {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-4);
}

.scene-ai-lines span {
  display: block;
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: var(--ag-text-muted);
  opacity: 0.32;
}

.scene-ai-lines .is-strong {
  width: 72%;
  background: var(--ag-text-primary);
  opacity: 0.55;
}

.scene-ai-lines .is-short {
  width: 48%;
}

.scene-ai-cta {
  display: block;
  width: 54px;
  height: 16px;
  margin-top: auto;
  border-radius: 999px;
  background: var(--ag-gradient-action);
}

.scene-ai-chart {
  flex: 0.85;
  display: flex;
  align-items: flex-end;
  gap: var(--ag-space-4);
  min-width: 0;
  padding: var(--ag-space-8);
}

.scene-ai-bar {
  display: block;
  flex: 1;
  min-width: 0;
  border-radius: 999px 999px 2px 2px;
  background: linear-gradient(180deg, var(--ag-brand-purple), var(--ag-action-blue));
}

.scene-table-preview {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-4);
  padding: var(--ag-space-8);
  background: var(--ag-bg-ice);
}

.scene-table-head,
.scene-table-row {
  display: grid;
  grid-template-columns: 10px minmax(0, 1fr) 34px 24px;
  align-items: center;
  gap: var(--ag-space-8);
  padding: 0 var(--ag-space-8);
  border-radius: var(--ag-radius-sm);
}

.scene-table-head {
  height: 20px;
  flex: none;
  background: var(--ag-bg-field);
}

.scene-table-row {
  flex: 1;
  min-height: 0;
  border: 1px solid var(--ag-line-soft);
  background: var(--ag-panel);
}

.scene-check {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  border: 1px solid var(--ag-line);
}

.scene-check.is-on {
  border-color: transparent;
  background: var(--ag-action-blue);
}

.scene-table-bar {
  display: block;
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: var(--ag-text-muted);
  opacity: 0.34;
}

.scene-table-bar.is-head {
  height: 4px;
  opacity: 0.45;
}

.scene-table-bar.is-value {
  opacity: 0.45;
}

.scene-table-pill {
  display: block;
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: var(--ag-line-soft);
}

.scene-status {
  display: block;
  width: 100%;
  height: 10px;
  border-radius: 999px;
}

.scene-status.is-done {
  background: color-mix(in srgb, var(--ag-success) 24%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ag-success) 38%, transparent);
}

.scene-status.is-doing {
  background: color-mix(in srgb, var(--ag-info) 24%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ag-info) 38%, transparent);
}

.scene-status.is-wait {
  background: color-mix(in srgb, var(--ag-warning) 24%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ag-warning) 38%, transparent);
}

.scene-brand {
  background-image: url('/aurora.webp');
  background-color: var(--ag-bg-blue);
}

.scene-brand-lines {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--ag-space-4);
  min-width: 0;
}

.scene-brand-lines span {
  display: block;
  width: 76%;
  height: 6px;
  border-radius: 999px;
  background: var(--ag-text-primary);
  opacity: 0.6;
}

.scene-brand-lines .is-short {
  width: 48%;
  opacity: 0.3;
}

.scene-brand-aa {
  flex: none;
  color: var(--ag-text-primary);
  font-size: var(--ag-size-title);
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
}

.scene-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  margin-top: auto;
  padding: 0 var(--ag-space-4);
}

.scene-meta-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.scene-meta strong {
  color: var(--ag-text-primary);
  font-size: var(--ag-size-subheading);
  font-weight: 500;
  line-height: var(--ag-leading-subheading);
}

.scene-meta-copy span {
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.scene-arrow {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 50%;
  border: 1px solid var(--ag-line-soft);
  background: var(--ag-surface-milk);
  color: var(--ag-text-secondary);
  transition: color 140ms ease, border-color 140ms ease;
}

.scene-card:hover .scene-arrow {
  border-color: var(--ag-line-strong);
  color: var(--ag-action-blue);
}

.demo-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 240px;
  gap: var(--ag-space-16);
  align-items: stretch;
  padding: var(--ag-space-16);
}

.demo-main {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-16);
  min-width: 0;
}

.demo-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ag-space-8);
}

.demo-options {
  flex-wrap: wrap;
  max-width: 100%;
}

.demo-body {
  min-width: 0;
}

.demo-side {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  min-width: 0;
  padding: var(--ag-space-16);
  border-radius: var(--ag-radius-md);
  border: 1px solid var(--ag-line-soft);
  background: var(--ag-surface-milk);
}

.demo-side-head {
  display: flex;
  align-items: center;
  gap: var(--ag-space-8);
  min-width: 0;
}

.demo-side-title {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.demo-side-title strong {
  color: var(--ag-text-primary);
  font-size: var(--ag-size-subheading);
  font-weight: 500;
  line-height: var(--ag-leading-subheading);
}

.demo-side-title span {
  color: var(--ag-text-muted);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.demo-side p {
  margin: 0;
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.demo-code-link {
  align-self: flex-start;
  margin-top: auto;
}

@media (max-width: 991px) {
  .overview-hero {
    grid-template-columns: 1fr;
  }

  .spec-list {
    flex: none;
    justify-content: flex-start;
  }

  .demo-shell {
    grid-template-columns: 1fr;
  }
}

@media (min-width: 768px) and (max-width: 991px) {
  .spec-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--ag-space-16);
  }
}

@media (max-width: 767px) {
  .overview-hero .stage {
    padding: var(--ag-space-8);
  }

  .scene-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 575px) {
  .spec-card,
  .demo-shell {
    padding-inline: var(--ag-space-8);
  }

  .demo-side p {
    text-wrap: balance;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene-card,
  .scene-card:hover {
    transform: none;
    transition: none;
  }
}
</style>
