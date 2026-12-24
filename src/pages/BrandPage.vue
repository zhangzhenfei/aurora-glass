<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { Button as AButton, Tag as ATag, Tooltip as ATooltip } from "@arco-design/web-vue";
import { ArrowUpRight, Check, Copy, Download, Sparkles, Wand2 } from "lucide-vue-next";
import PageHead from "../shared/PageHead.vue";
import SectionHead from "../shared/SectionHead.vue";
import { copyText, glassStyle, isGradient, notify, resolveTokenValue } from "../shared/ui.js";
import { components as siteComponents } from "../components.js";
import { guide as siteGuide } from "../guide.js";
import { useTheme } from "../shared/theme.js";

const props = defineProps({
  tokens: Object,
  components: { type: Array, default: () => siteComponents },
  guide: { type: Object, default: () => siteGuide },
});

const router = useRouter();
const { activeTokens, activeMaterials: materials } = useTheme();
const tokens = computed(() => props.tokens ?? activeTokens.value);

const SWATCH_KEYS = [
  "brand-blue",
  "brand-purple",
  "action-blue",
  "action-purple",
  "gradient-brand",
  "gradient-action",
];

const TONE_LABELS = ["简洁专业", "轻量通透", "结果先行"];

const panel = computed(() => materials.value.find((item) => item.id === "G2"));

const brandSwatches = computed(() =>
  SWATCH_KEYS.map((key) => [key, tokens.value[key]])
    .filter(([, value]) => value)
    .map(([key, value]) => ({
      key,
      value: String(value),
      resolved: String(resolveTokenValue(tokens.value, value)),
    })),
);

const versionLabel = computed(() =>
  String(props.guide?.version || "1.0")
    .split(".")
    .slice(0, 2)
    .join("."),
);

const stats = computed(() => [
  { value: String(materials.value.length).padStart(2, "0"), label: "玻璃预设" },
  { value: String(props.components?.length || 20).padStart(2, "0"), label: "交互组件" },
  { value: String(Object.keys(tokens.value).length), label: "设计变量" },
]);

const FLOAT_STYLES = computed(() => ({
  aa: glassStyle(materials.value.find((item) => item.id === "G1")),
  palette: glassStyle(materials.value.find((item) => item.id === "G4")),
  card: glassStyle(panel.value),
}));

function swatchStyle(item) {
  return isGradient(item.resolved)
    ? { backgroundImage: item.resolved }
    : { backgroundColor: item.resolved };
}

async function copySwatch(item) {
  const ok = await copyText(item.resolved);
  notify(ok ? `已复制 --ag-${item.key}` : "复制失败，请手动复制", ok ? "success" : "danger");
}

async function copyBrandGradient() {
  const source = tokens.value["gradient-brand"] ?? "linear-gradient(110deg,#9E7DFB,#5D6EFC)";
  const value = String(resolveTokenValue(tokens.value, source));
  const ok = await copyText(value);
  notify(ok ? "已复制品牌渐变 CSS" : "复制失败，请手动复制", ok ? "success" : "danger");
}

</script>

<template>
  <div class="page-stack brand-page">
    <PageHead
      title="品牌展示模板"
      badge="brand 模式"
      description="参考品牌氛围图：极光与折射集中在文字之外，用一句价值主张、一个主入口与独立材质样例区建立记忆点。"
    >
      <template #eyebrow>
        <Sparkles :size="13" /> TEMPLATES · 品牌展示
      </template>
    </PageHead>

    <section class="brand-hero" :style="{ backgroundImage: 'url(/aurora.webp)' }" aria-label="品牌首屏">
      <div class="brand-hero-veil" aria-hidden="true" />
      <div class="brand-hero-copy">
        <span class="brand-eyebrow">
          <Sparkles :size="14" /> AURORA GLASS · v{{ versionLabel }}
        </span>
        <h2>
          让每一层界面，<br />
          都有<span class="title-gradient">光的秩序</span>。
        </h2>
        <p>明亮浅蓝紫、通透白描边与克制柔影，构成一套可直接用于 AI 创作、数据后台与品牌官网的玻璃拟态规范。</p>
        <div class="brand-hero-actions">
          <a-button type="primary" size="large" :href="router.resolve('/overview').href">
            <template #icon><Sparkles :size="17" /></template>探索设计系统
          </a-button>
          <a-tooltip content="复制解析后的品牌渐变 CSS">
            <a-button
              type="secondary"
              size="large"
              class="brand-copy-btn"
              @click="copyBrandGradient"
            >
              <template #icon><Copy :size="16" /></template>复制品牌渐变
            </a-button>
          </a-tooltip>
        </div>
        <div class="brand-hero-meta">
          <span v-for="item in stats" :key="item.label"><strong>{{ item.value }}</strong> {{ item.label }}</span>
        </div>
      </div>

      <div class="brand-hero-art" aria-hidden="true">
        <div class="brand-float brand-float-aa" :style="FLOAT_STYLES.aa">
          <span>Aa</span>
          <small>Inter · 600</small>
        </div>
        <div class="brand-float brand-float-palette" :style="FLOAT_STYLES.palette">
          <span class="brand-float-label">极光色板</span>
          <div class="brand-float-dots">
            <i
              v-for="item in brandSwatches.slice(0, 5)"
              :key="item.key"
              :style="isGradient(item.resolved) ? { backgroundImage: item.resolved } : { backgroundColor: item.resolved }"
            />
          </div>
        </div>
        <div class="brand-float brand-float-card" :style="FLOAT_STYLES.card">
          <span class="brand-float-icon">
            <Sparkles :size="15" />
          </span>
          <div>
            <strong>G2 内容面板</strong>
            <small>填充 {{ panel.fill }}% · 模糊 {{ panel.blur }}px</small>
          </div>
          <Check :size="16" />
        </div>
      </div>
    </section>

    <div class="brand-assets-grid">
      <section class="brand-asset g-card" aria-label="品牌标识">
        <SectionHead title="品牌标识" hint="星芒符号 + Aurora Glass 字标" />
        <div class="brand-lockup">
          <span class="brand-mark brand-mark-lg">
            <Sparkles :size="24" :stroke-width="1.9" />
          </span>
          <div>
            <strong>Aurora Glass</strong>
            <span>极光玻璃设计系统</span>
          </div>
        </div>
        <div class="brand-lockup-sizes">
          <span class="brand-mark brand-mark-md">
            <Sparkles :size="18" />
          </span>
          <span class="brand-mark brand-mark-sm">
            <Sparkles :size="14" />
          </span>
          <span class="brand-mark brand-mark-plain">
            <Sparkles :size="20" />
          </span>
          <span class="demo-note">最小尺寸 20px · 保持四周留白 ≥ 0.5× 图标宽度</span>
        </div>
      </section>

      <section class="brand-asset g-card" aria-label="品牌色板">
        <SectionHead title="品牌色板" hint="点击色块复制解析后的色值" />
        <div class="brand-swatches">
          <a-tooltip v-for="item in brandSwatches" :key="item.key" :content="`${item.resolved} · 点击复制`">
            <a-button
              type="text"
              size="mini"
              class="brand-swatch"
              :aria-label="`复制 --ag-${item.key} 色值`"
              @click="copySwatch(item)"
            >
              <span :style="swatchStyle(item)" />
              <code>{{ item.key }}</code>
            </a-button>
          </a-tooltip>
        </div>
      </section>

      <section class="brand-asset g-card" aria-label="品牌语气">
        <SectionHead title="字体与语气" hint="简洁、专业、少形容词" />
        <div class="brand-tone-specimen">
          <strong>清晰、通透、有呼吸感。</strong>
          <p>用动词 + 对象描述操作，用具体状态解释结果；装饰只占用空白区，不遮挡标题与主入口。</p>
        </div>
        <div class="chip-row brand-tone-tags">
          <a-tag v-for="label in TONE_LABELS" :key="label" class="pill brand-tone-tag">{{ label }}</a-tag>
        </div>
      </section>
    </div>

    <section aria-label="材质样例">
      <SectionHead title="材质样例区" hint="极光与折射集中在文字之外，材质在独立区域展示" />
      <div class="brand-material-grid">
        <a-tooltip
          v-for="material in materials"
          :key="material.id"
          :content="`${material.id} ${material.name} · ${material.use}`"
        >
          <router-link
            class="brand-material g-card"
            :to="{ path: '/overview', query: { material: material.id } }"
          >
            <span class="brand-material-bg" :style="{ backgroundImage: 'url(/aurora.webp)' }">
              <span class="brand-material-tile" :style="glassStyle(material)" />
            </span>
            <span class="brand-material-meta">
              <strong>{{ material.id }} · {{ material.name }}</strong>
              <small>
                <span>{{ material.fill }}% 填充</span>
                <span>{{ material.blur }}px 模糊</span>
                <span>{{ material.radius }}px 圆角</span>
              </small>
            </span>
            <ArrowUpRight :size="16" />
          </router-link>
        </a-tooltip>
      </div>
    </section>

    <section class="brand-cta g-card" aria-label="品牌行动区">
      <div>
        <strong>把极光玻璃带入你的下一个界面</strong>
        <span>规范、组件、模板与 AI 资源包均已就绪。</span>
      </div>
      <div class="brand-cta-actions">
        <a-button type="secondary" size="medium" :href="router.resolve('/templates/workbench').href">
          <template #icon><Wand2 :size="16" /></template>进入 AI 工作台
        </a-button>
        <a-button type="primary" size="medium" :href="router.resolve('/resources/download').href">
          <template #icon><Download :size="16" /></template>下载 AI 资源包
        </a-button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.brand-swatches :deep(.brand-swatch.arco-btn) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ag-space-4);
  width: 100%;
  height: auto;
  min-height: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: inherit;
  font-weight: 400;
  line-height: 1.4;
  box-shadow: none;
  transition: none;
}

.brand-swatches :deep(.brand-swatch.arco-btn:hover),
.brand-swatches :deep(.brand-swatch.arco-btn:active),
.brand-swatches :deep(.brand-swatch.arco-btn:focus) {
  border: 0;
  background: transparent;
  color: inherit;
  box-shadow: none;
  filter: none;
  transform: none;
}

.brand-swatches :deep(.brand-swatch.arco-btn:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 3px;
  border-radius: 12px;
}

.brand-swatches :deep(.brand-swatch.arco-btn > span:first-child) {
  display: block;
  width: 100%;
  height: 42px;
  border: 2px solid var(--ag-g2-border);
  border-radius: 11px;
  box-shadow: var(--ag-shadow-1);
  transition: transform 140ms ease;
}

.brand-swatches :deep(.brand-swatch.arco-btn:hover > span:first-child) {
  transform: translateY(-2px);
}

.brand-swatches :deep(.brand-swatch.arco-btn code) {
  max-width: 100%;
  color: var(--ag-text-primary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  font-weight: 500;
}

.brand-tone-tags :deep(.brand-tone-tag.arco-tag) {
  border-color: var(--ag-g3-border);
  border-radius: 999px;
  background: var(--ag-g3-fill);
  color: var(--ag-text-secondary, #4b5873);
  box-shadow: none;
}

.brand-material-grid :deep(.brand-material:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}

@container (max-width: 279.98px) {
  .brand-swatches :deep(.brand-swatch.arco-btn) {
    flex-direction: row;
    justify-content: flex-start;
    gap: var(--ag-space-8);
  }

  .brand-swatches :deep(.brand-swatch.arco-btn > span:first-child) {
    width: 64px;
    flex: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .brand-swatches :deep(.brand-swatch.arco-btn > span:first-child) {
    transition: none;
  }
}
</style>
