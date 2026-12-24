<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { Monitor, Sparkles } from "lucide-vue-next";
import { guide } from "../../guide.js";
import { tokens } from "../../tokens.js";
import { useTheme } from "../../shared/theme.js";
import { resolveTokenValue, toCssSize, tokenNumber } from "../../shared/ui.js";
import PageHead from "../../shared/PageHead.vue";
import SectionHead from "../../shared/SectionHead.vue";
import TokenChip from "./TokenChip.vue";

const FALLBACK_LAYOUTS = [
  { id: "xs", min: 0, columns: 24, margin: 16, gap: 16, behavior: "手机。单列内容。" },
  { id: "md", min: 768, columns: 24, margin: 24, gap: 16, behavior: "平板。抽屉导航，主辅内容可下移。" },
  { id: "lg", min: 992, columns: 24, margin: 24, gap: 24, behavior: "桌面。展开侧栏，主辅区可并排。" },
];

const layouts =
  Array.isArray(guide.layout) && guide.layout.length ? guide.layout : FALLBACK_LAYOUTS;
const sortedLayouts = [...layouts].sort((a, b) => a.min - b.min);

const width = ref(typeof window === "undefined" ? 1440 : window.innerWidth);

const activeLayout = computed(
  () =>
    [...sortedLayouts].reverse().find((item) => width.value >= item.min) ||
    sortedLayouts[0] || FALLBACK_LAYOUTS[0],
);

const spacing = Object.entries(tokens)
  .filter(([key]) => key.startsWith("space-"))
  .map(([key, value]) => ({ key, value, px: tokenNumber(value) }))
  .sort((a, b) => a.px - b.px);

const radii = Object.entries(tokens)
  .filter(([key]) => key.startsWith("radius-"))
  .map(([key, value]) => ({ key, value }));

const buttonSizes = [...(guide.arco?.buttonSizes || [])].sort((a, b) => a.height - b.height);

const { activeTokens } = useTheme();
const shadows = computed(() => Object.entries(activeTokens.value)
  .filter(([key]) => key.startsWith("shadow-"))
  .map(([key, value]) => ({
    key,
    value,
    resolved: String(resolveTokenValue(activeTokens.value, value)),
  })));

const layoutTokens = [
  ...spacing.map((item) => [item.key, item.value]),
  ...radii.map((item) => [item.key, item.value]),
];

let handleResize = null;

onMounted(() => {
  width.value = window.innerWidth;
  handleResize = () => {
    width.value = window.innerWidth;
  };
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  if (handleResize) window.removeEventListener("resize", handleResize);
});

function wireColumns(columns) {
  return Math.max(1, Math.min(Number(columns) || 1, 24));
}

function wireStyle(columns) {
  return {
    gridTemplateColumns: `repeat(${wireColumns(columns)}, minmax(0, 1fr))`,
  };
}

function radiusStyle(item) {
  return {
    borderRadius: item.key === "radius-full" ? "999px" : toCssSize(item.value, "12px"),
  };
}

function shadowStyle(item) {
  return {
    boxShadow: item.key === "shadow-0" ? "none" : item.resolved,
  };
}
</script>

<template>
  <div class="layout-page page-stack">
    <PageHead
      title="间距与布局"
      :badge="`${activeLayout.id || 'xs'} · ${width}px`"
      description="沿用项目已有的间距、栅格和控件尺寸。没有现成规范时，可参考展示站的 4/8/16/24px 间距与 24 栏栅格。"
    >
      <template #eyebrow>
        <Sparkles :size="13" aria-hidden="true" /> FOUNDATIONS · 间距与布局
      </template>
    </PageHead>

    <section aria-label="响应式断点">
      <SectionHead
        title="响应式断点"
        :hint="`Arco 六档断点 · 当前 ${width}px 命中 ${activeLayout.id || 'xs'} · ≥${activeLayout.min}px`"
      />
      <div class="layout-grid">
        <article
          v-for="item in sortedLayouts"
          :key="item.min"
          class="layout-card g-card"
          :class="{ 'is-active': item.min === activeLayout.min }"
        >
          <div class="layout-card-head">
            <span class="sample-kicker">
              <Monitor :size="14" aria-hidden="true" /> {{ item.id }} · ≥ {{ item.min }}px
            </span>
            <a-tag v-if="item.min === activeLayout.min" class="layout-current-tag" size="small">
              当前命中
            </a-tag>
          </div>
          <div class="layout-wire" aria-hidden="true">
            <div class="layout-wire-side" />
            <div class="layout-wire-main" :style="wireStyle(item.columns)">
              <i v-for="index in wireColumns(item.columns)" :key="index" />
            </div>
          </div>
          <div class="layout-stats">
            <div>
              <span>栏数</span>
              <strong>{{ item.columns }}</strong>
            </div>
            <div>
              <span>边距</span>
              <strong>{{ item.margin }}px</strong>
            </div>
            <div>
              <span>栏间距</span>
              <strong>{{ item.gap }}px</strong>
            </div>
          </div>
          <p>{{ item.behavior }}</p>
        </article>
      </div>
    </section>

    <section aria-label="间距尺度">
      <SectionHead title="间距尺度" hint="组件只用 4/8/16/24 · 32/48 仅用于页面留白" />
      <div class="scale-card g-card">
        <div v-for="item in spacing" :key="item.key" class="space-row">
          <code>--ag-{{ item.key }}</code>
          <div class="space-bar-wrap">
            <span
              class="space-bar"
              :style="{ width: `${Math.max(4, Math.min(100, item.px))}%` }"
            />
          </div>
          <span class="scale-value">{{ item.value }}</span>
        </div>
      </div>
    </section>

    <div class="two-col-grid">
      <section aria-label="圆角与控件高度">
        <SectionHead title="圆角与 Arco 控件高度" hint="圆角是视觉定制 · 高度直接跟随 Arco Button" />
        <div class="radius-card g-card">
          <div class="radius-row">
            <div v-for="item in radii" :key="item.key" class="radius-item">
              <span class="radius-sample" :style="radiusStyle(item)" />
              <code>{{ item.key }}</code>
              <small>{{ item.value }}</small>
            </div>
          </div>
          <div class="control-list">
            <div v-for="item in buttonSizes" :key="item.name" class="control-row">
              <code>size="{{ item.name }}"</code>
              <div class="control-bar-wrap">
                <span
                  class="control-bar"
                  :style="{ height: `${item.height}px` }"
                >
                  {{ item.height }}px · padding {{ item.padding }}px
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="阴影层级">
        <SectionHead title="阴影层级" hint="柔影随明暗模式变化，表达不同高度" />
        <div class="shadow-grid">
          <div v-for="item in shadows" :key="item.key" class="shadow-card g-card">
            <span class="shadow-sample" :style="shadowStyle(item)" />
            <div>
              <code>{{ item.key }}</code>
              <span>{{ item.value }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <section aria-label="布局变量">
      <SectionHead title="布局变量" hint="点击复制变量引用" />
      <div class="token-chip-grid">
        <TokenChip v-for="[name, value] in layoutTokens" :key="name" :name="name" :value="value" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.layout-page :deep(.layout-current-tag.arco-tag) {
  border: 1px solid rgba(8, 99, 76, 0.16);
  background: rgba(221, 246, 236, 0.88);
  color: var(--ag-success, #08634c);
  font-weight: 600;
  box-shadow: none;
}

@media (max-width: 767px) {
  .shadow-card > div > span {
    min-height: calc(var(--ag-leading-body) * 2);
  }
}
</style>
