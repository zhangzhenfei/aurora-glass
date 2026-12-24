<script setup>
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import {
  ArrowRight,
  CircleDot,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Square,
  Wind,
} from "lucide-vue-next";
import { cssText as systemCssText } from "../../tokens.js";
import { useTheme } from "../../shared/theme.js";
import { glassCss, glassStyle, notify } from "../../shared/ui.js";
import CodeBlock from "../../shared/CodeBlock.vue";
import CopyButton from "../../shared/CopyButton.vue";
import PageHead from "../../shared/PageHead.vue";
import SectionHead from "../../shared/SectionHead.vue";
import TokenChip from "./TokenChip.vue";

const MATERIAL_LAYERS = [
  {
    icon: Layers,
    title: "填充强度",
    desc: "只调整背景 alpha，不用整体 opacity，保证文字与图标清晰。",
    token: "g2-fill",
  },
  {
    icon: Wind,
    title: "背景模糊",
    desc: "同一位置最多两层模糊，重复列表与行内元素不单独模糊。",
    token: "g2-blur",
  },
  {
    icon: Square,
    title: "描边强度",
    desc: "以半透明描边界定玻璃边缘，深色图片上适当提高描边强度。",
    token: "g2-border",
  },
  {
    icon: Sparkles,
    title: "顶部高光",
    desc: "高光随材质和明暗模式变化，避免再叠加一道亮线。",
    token: "g2-shadow",
  },
  {
    icon: CircleDot,
    title: "层级柔影",
    desc: "柔影随材质层级变化，帮助区分面板和浮层。",
    token: "g4-shadow",
  },
];

const { activeTokens, activeMaterials: materialPresets } = useTheme();
const presetId = ref("G2");
const glassEffect = ref(true);
const cssMode = ref("system");
const overrides = ref({});
const activePreset = computed(
  () => materialPresets.value.find((item) => item.id === presetId.value),
);
const params = computed(() => ({ highlight: true, ...activePreset.value, ...overrides.value }));
const customized = computed(() => !glassEffect.value || Object.keys(overrides.value).length > 0);

function setParam(key, value) {
  const standard = key === "highlight" ? true : activePreset.value[key];
  if (value === standard) delete overrides.value[key];
  else overrides.value[key] = value;
}

const materialTokens = computed(() => Object.entries(activeTokens.value).filter(([key]) => /^g[1-4]-/.test(key) || key === "glass-saturation"));

function flatGlassCss() {
  return [
    ".aurora-glass-demo {",
    "  background: var(--ag-panel);",
    "  border: 1px solid var(--ag-line-soft, rgba(115, 127, 154, 0.18));",
    `  border-radius: ${params.value.radius}px;`,
    "  box-shadow: none;",
    "  -webkit-backdrop-filter: none;",
    "  backdrop-filter: none;",
    "}",
  ].join("\n");
}

const liveStyle = computed(() => {
  if (!glassEffect.value) {
    return {
      background: "var(--ag-panel)",
      border: "1px solid var(--ag-line-soft, rgba(115, 127, 154, 0.18))",
      borderRadius: `${params.value.radius}px`,
      boxShadow: "none",
      WebkitBackdropFilter: "none",
      backdropFilter: "none",
    };
  }
  return glassStyle(params.value);
});

const currentCss = computed(() => (glassEffect.value ? glassCss(params.value) : flatGlassCss()));

const presetCss = computed(() =>
  materialPresets.value
    .map((material) => `/* ${material.id} ${material.name} */\n${glassCss(material)}`)
    .join("\n\n"),
);

const cssCode = computed(() => {
  if (cssMode.value === "current") return currentCss.value;
  if (cssMode.value === "presets") return presetCss.value;
  return systemCssText;
});

const cssTitle = computed(() => {
  if (cssMode.value === "current") return `当前参数 · ${activePreset.value.id} ${activePreset.value.name}`;
  if (cssMode.value === "presets") return "G1–G4 标准材质 CSS";
  return "Aurora Glass · 标准样式";
});

const cssCopyToast = computed(() => {
  if (cssMode.value === "current") {
    return glassEffect.value ? "已复制当前玻璃 CSS" : "已复制当前实底降级 CSS";
  }
  if (cssMode.value === "presets") return "已复制 G1–G4 标准材质 CSS";
  return "已复制标准版 CSS";
});

function applyPreset(value) {
  presetId.value = value;
  overrides.value = {};
  glassEffect.value = true;
}

function resetCurrent() {
  applyPreset(presetId.value);
  notify(`已重置为 ${activePreset.value.id} ${activePreset.value.name}`, "info");
}

const percentTooltip = (value) => `${value}%`;
const pixelTooltip = (value) => `${value}px`;

const vRadioName = {
  mounted(group, { value }) {
    group.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.name = value;
    });
  },
};

const vSliderLabel = {
  mounted(element, { value }) {
    element.querySelector('[role="slider"]')?.setAttribute("aria-label", value);
  },
};

function adjustSlider(event, value, min, max, increment, update) {
  const values = {
    ArrowLeft: value - increment,
    ArrowDown: value - increment,
    ArrowRight: value + increment,
    ArrowUp: value + increment,
    Home: min,
    End: max,
  };
  if (!Object.hasOwn(values, event.key)) return;
  event.preventDefault();
  update(Math.min(max, Math.max(min, values[event.key])));
}
</script>

<template>
  <div class="material-page page-stack">
    <PageHead
      title="玻璃材质"
      :badge="`${materialPresets.length} 个预设`"
      description="用填充、模糊、描边、高光与柔影五层结构区分前后关系；靠近用户的内容提高填充强度，长文与密集数据优先保证阅读。"
    >
      <template #eyebrow>
        <Sparkles :size="13" aria-hidden="true" /> FOUNDATIONS · 材质
      </template>
    </PageHead>

    <section aria-label="材质五层结构">
      <SectionHead title="五层结构" hint="每一层都有对应的 --ag- 变量" />
      <div class="layer-grid">
        <div v-for="(layer, index) in MATERIAL_LAYERS" :key="layer.title" class="layer-card g-card">
          <div class="layer-head">
            <span class="layer-index">0{{ index + 1 }}</span>
            <component :is="layer.icon" :size="18" aria-hidden="true" />
          </div>
          <strong>{{ layer.title }}</strong>
          <p>{{ layer.desc }}</p>
          <code>--ag-{{ layer.token }}</code>
        </div>
      </div>
    </section>

    <section aria-label="材质参数实演">
      <SectionHead
        title="参数实演"
        hint="切换 G1–G4 或拖动滑杆，实时观察极光背景上的玻璃效果"
      />
      <div class="material-lab">
        <div class="material-stage" :style="{ backgroundImage: 'url(/aurora.webp)' }">
          <div class="material-stage-top">
            <span class="material-stage-chip">
              {{ activePreset.id }} · {{ activePreset.name }}
            </span>
            <span class="material-stage-chip">
              {{ glassEffect ? "backdrop-filter 开启" : "实底降级" }}
            </span>
          </div>
          <div class="material-live-card" :class="{ 'is-flat': !glassEffect }" :style="liveStyle">
            <div class="material-live-head">
              <span class="icon-bubble">
                <Sparkles :size="17" aria-hidden="true" />
              </span>
              <div>
                <strong>{{ activePreset.name }}</strong>
                <small>{{ activePreset.id }} · 实时预演</small>
              </div>
            </div>
            <p>靠近用户的内容提高填充强度，长文与密集数据优先保证阅读。</p>
            <div class="material-live-meta" aria-live="polite">
              <span>填充 {{ params.fill }}%</span>
              <span>模糊 {{ params.blur }}px</span>
              <span>描边 {{ params.border }}%</span>
            </div>
          </div>
        </div>

        <div class="material-controls g-card">
          <div class="material-controls-head">
            <div>
              <span class="material-id">{{ activePreset.id }}</span>
              <strong>{{ activePreset.name }}</strong>
            </div>
            <span class="pill" :class="customized ? 'pill-warm' : 'pill-soft'">
              {{ customized ? "已微调" : "标准预设" }}
            </span>
          </div>

          <div class="material-preset-group">
            <span class="field-label">标准预设</span>
            <a-radio-group
              v-model="presetId"
              v-radio-name="'material-preset'"
              class="material-presets"
              type="button"
              size="small"
              role="radiogroup"
              aria-label="标准预设"
              @change="applyPreset"
            >
              <a-radio v-for="material in materialPresets" :key="material.id" :value="material.id">
                {{ material.id }} · {{ material.name }}
              </a-radio>
            </a-radio-group>
          </div>

          <div class="lab-slider-grid">
            <div class="lab-control" role="group" aria-label="填充强度">
              <div class="lab-control-head">
                <span>填充强度</span>
                <output>{{ params.fill }}%</output>
              </div>
              <a-slider
                :model-value="params.fill"
                @update:model-value="setParam('fill', $event)"
                v-slider-label="'填充强度'"
                class="lab-slider"
                :min="10"
                :max="100"
                :step="1"
                :format-tooltip="percentTooltip"
                @keydown="adjustSlider($event, params.fill, 10, 100, 1, (value) => setParam('fill', value))"
              />
            </div>
            <div class="lab-control" role="group" aria-label="背景模糊">
              <div class="lab-control-head">
                <span>背景模糊</span>
                <output>{{ params.blur }}px</output>
              </div>
              <a-slider
                :model-value="params.blur"
                @update:model-value="setParam('blur', $event)"
                v-slider-label="'背景模糊'"
                class="lab-slider"
                :min="0"
                :max="64"
                :step="1"
                :format-tooltip="pixelTooltip"
                @keydown="adjustSlider($event, params.blur, 0, 64, 1, (value) => setParam('blur', value))"
              />
            </div>
            <div class="lab-control" role="group" aria-label="描边强度">
              <div class="lab-control-head">
                <span>描边强度</span>
                <output>{{ params.border }}%</output>
              </div>
              <a-slider
                :model-value="params.border"
                @update:model-value="setParam('border', $event)"
                v-slider-label="'描边强度'"
                class="lab-slider"
                :min="0"
                :max="100"
                :step="1"
                :format-tooltip="percentTooltip"
                @keydown="adjustSlider($event, params.border, 0, 100, 1, (value) => setParam('border', value))"
              />
            </div>
            <div class="lab-control" role="group" aria-label="圆角">
              <div class="lab-control-head">
                <span>圆角</span>
                <output>{{ params.radius }}px</output>
              </div>
              <a-slider
                :model-value="params.radius"
                @update:model-value="setParam('radius', $event)"
                v-slider-label="'圆角'"
                class="lab-slider"
                :min="8"
                :max="32"
                :step="1"
                :format-tooltip="pixelTooltip"
                @keydown="adjustSlider($event, params.radius, 8, 32, 1, (value) => setParam('radius', value))"
              />
            </div>
          </div>

          <div class="lab-switches">
            <div class="lab-switch">
              <span class="lab-switch-label">
                <Sparkles :size="14" aria-hidden="true" /> 顶部高光
              </span>
              <a-switch :model-value="params.highlight" size="small" aria-label="顶部高光" @update:model-value="setParam('highlight', $event)" />
            </div>
            <div class="lab-switch">
              <span class="lab-switch-label">
                <Layers :size="14" aria-hidden="true" /> 玻璃效果
              </span>
              <a-switch v-model="glassEffect" size="small" aria-label="玻璃效果" />
            </div>
          </div>

          <p class="lab-guidance" aria-live="polite">
            {{
              glassEffect
                ? "填充只改背景 alpha，不在容器上设置整体 opacity；同一位置最多叠加两层模糊。"
                : "已关闭背景模糊与玻璃投影，模拟不支持或减少透明度时的实底降级。"
            }}
          </p>

          <div class="lab-actions">
            <a-button class="lab-reset" @click="resetCurrent">
              <template #icon><RotateCcw :size="14" aria-hidden="true" /></template>重置
            </a-button>
            <CopyButton
              :text="currentCss"
              label="复制当前 CSS"
              copied-label="已复制"
              :toast="glassEffect ? '已复制当前玻璃 CSS' : '已复制当前实底降级 CSS'"
              size="medium"
            />
          </div>
        </div>
      </div>
    </section>

    <section aria-label="材质预设">
      <SectionHead title="G1–G4 标准预设" hint="表格、长文和代码使用独立的 Solid 实底（.ag-solid），不叠加背景模糊。" />
      <div class="material-grid">
        <article v-for="material in materialPresets" :key="material.id" class="material-card g-card">
          <div class="material-preview" :style="{ backgroundImage: 'url(/aurora.webp)' }">
            <div class="material-preview-chip">{{ material.id }}</div>
            <div class="material-demo" :style="glassStyle(material)">
              <span class="material-demo-top">
                <Sparkles :size="15" aria-hidden="true" />
                <strong>{{ material.name }}</strong>
              </span>
              <span class="material-demo-line" />
              <span class="material-demo-line short" />
              <span class="material-demo-pill">玻璃预演</span>
            </div>
          </div>
          <div class="material-body">
            <div class="material-title-row">
              <div>
                <span class="material-id">{{ material.id }}</span>
                <h3>{{ material.name }}</h3>
              </div>
              <CopyButton
                icon-only
                :text="glassCss(material)"
                :title="`复制 ${material.id} CSS`"
                :toast="`已复制 ${material.id} 材质 CSS`"
              />
            </div>
            <div class="material-stats">
              <div>
                <span>填充</span>
                <strong>{{ material.fill }}%</strong>
              </div>
              <div>
                <span>模糊</span>
                <strong>{{ material.blur }}px</strong>
              </div>
              <div>
                <span>描边</span>
                <strong>{{ material.border }}%</strong>
              </div>
              <div>
                <span>圆角</span>
                <strong>{{ material.radius }}px</strong>
              </div>
            </div>
            <p class="material-use">{{ material.use }}</p>
            <code class="material-shadow" tabindex="0" :title="material.shadow">{{ material.shadow }}</code>
            <RouterLink
              class="link-btn material-try"
              :to="{ path: '/overview', query: { material: material.id } }"
            >
              <SlidersHorizontal :size="14" aria-hidden="true" /> 在调节器中试用
              <ArrowRight :size="14" aria-hidden="true" />
            </RouterLink>
          </div>
        </article>
      </div>
    </section>

    <section aria-label="材质变量">
      <SectionHead title="材质变量" hint="点击复制 CSS 变量引用" />
      <div class="token-chip-grid">
        <TokenChip v-for="[name, value] in materialTokens" :key="name" :name="name" :value="value" />
      </div>
    </section>

    <section aria-label="标准 CSS">
      <SectionHead
        title="标准 CSS"
        hint="完整样式由系统注入，以下文本与下载资源包保持一致；可切换当前参数、G1–G4 或完整系统 CSS"
      >
        <template #action>
          <CopyButton
            :text="systemCssText"
            label="复制全部 CSS"
            copied-label="已复制"
            toast="已复制标准版 CSS"
          />
        </template>
      </SectionHead>
      <a-tabs
        v-model:active-key="cssMode"
        class="material-code-tabs"
        type="rounded"
        size="small"
        hide-content
      >
        <a-tab-pane key="system" title="完整系统 CSS"></a-tab-pane>
        <a-tab-pane key="presets" title="G1–G4 标准预设"></a-tab-pane>
        <a-tab-pane key="current" title="当前参数 CSS"></a-tab-pane>
      </a-tabs>
      <CodeBlock
        :code="cssCode"
        :title="cssTitle"
        language="css"
        :max-height="430"
        copy-label="复制 CSS"
        :copy-toast="cssCopyToast"
      />
    </section>
  </div>
</template>

<style scoped>
.material-lab {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: var(--ag-space-16);
  align-items: stretch;
}

.material-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 344px;
  padding: var(--ag-space-48) var(--ag-space-16) var(--ag-space-48);
  overflow: hidden;
  border: 1px solid var(--ag-g2-border);
  border-radius: 24px;
  background-color: #8f9ee0;
  background-position: center;
  background-size: cover;
  box-shadow: var(--ag-g2-shadow);
  isolation: isolate;
}

.material-stage::before {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(140deg, rgba(255, 255, 255, 0.22), rgba(44, 58, 140, 0.1));
  content: "";
  pointer-events: none;
}

.material-stage-top {
  position: absolute;
  top: 12px;
  right: 12px;
  left: 12px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
}

.material-stage-chip {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: var(--ag-space-4) var(--ag-space-8);
  border: 1px solid var(--ag-g3-border);
  border-radius: 999px;
  background: var(--ag-g3-fill);
  box-shadow: var(--ag-g3-shadow);
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  font-weight: 400;
  line-height: var(--ag-leading-body);
  -webkit-backdrop-filter: blur(var(--ag-g3-blur)) saturate(var(--ag-glass-saturation));
  backdrop-filter: blur(var(--ag-g3-blur)) saturate(var(--ag-glass-saturation));
}

.material-live-card {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  width: min(100%, 332px);
  padding: var(--ag-space-16) var(--ag-space-16);
  color: var(--ag-text-primary, #14233f);
}

.material-live-head {
  display: flex;
  align-items: center;
  gap: var(--ag-space-8);
}

.material-live-head > div {
  display: flex;
  flex-direction: column;
  line-height: 1.33;
}

.material-live-head strong {
  font-size: var(--ag-size-subheading);
  font-weight: 500;
  line-height: var(--ag-leading-subheading);
}

.material-live-head small {
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.material-live-card p {
  margin: 0;
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

.material-live-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ag-space-4);
}

.material-live-meta span {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: var(--ag-space-4) var(--ag-space-8);
  border: 1px solid var(--ag-g3-border);
  border-radius: 999px;
  background: var(--ag-g3-fill);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  line-height: var(--ag-leading-body);
}

.material-controls {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: var(--ag-space-8);
  padding: var(--ag-space-16) var(--ag-space-16);
  border-radius: 22px;
}

.material-controls-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
}

.material-controls-head > div {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.33;
}

.material-controls-head strong {
  color: var(--ag-text-primary);
  font-size: var(--ag-size-subheading);
  line-height: var(--ag-leading-subheading);
  font-weight: 500;
}

.field-label {
  display: block;
  margin-bottom: var(--ag-space-4);
}

.material-page :deep(.material-presets.arco-radio-group-button) {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  width: 100%;
  padding: 0;
  border-radius: 0;
  background: transparent;
  line-height: normal;
}

.material-page :deep(.material-presets .arco-radio-button) {
  display: inline-flex;
  align-items: center;
  margin: 0;
}

.material-page :deep(.material-presets .arco-radio-button::before),
.material-page :deep(.material-presets .arco-radio-button::after) {
  display: none;
}

.material-page :deep(.material-presets .arco-radio-button:has(input:focus-visible)) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}

.lab-slider-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ag-space-8) var(--ag-space-16);
}

.lab-control {
  min-width: 0;
}

.lab-control-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  margin-bottom: var(--ag-space-4);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  font-weight: 400;
  line-height: var(--ag-leading-body);
}

.lab-control-head output {
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-body);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.lab-switches {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  margin-top: auto;
}

.lab-switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1 1 132px;
  gap: var(--ag-space-8);
  min-height: 36px;
  padding: var(--ag-space-8) var(--ag-space-8);
  border: 1px solid var(--ag-g3-border);
  border-radius: 10px;
  background: var(--ag-g3-fill);
}

.lab-switch-label {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-4);
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  font-weight: 400;
  line-height: var(--ag-leading-body);
}

.lab-switch-label svg {
  color: var(--ag-brand-purple, #9e7dfb);
}

.lab-guidance {
  min-height: 32px;
  margin: 0;
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.lab-actions {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: var(--ag-space-8);
}

.material-page :deep(.material-code-tabs .arco-tabs-nav) {
  margin-bottom: var(--ag-space-8);
  padding: 0;
}

.material-page :deep(.material-code-tabs .arco-tabs-nav::before) {
  display: none;
}

.material-page :deep(.material-code-tabs .arco-tabs-nav-tab-list) {
  gap: var(--ag-space-8);
}

.material-page :deep(.material-code-tabs .arco-tabs-tab) {
  display: inline-flex;
  align-items: center;
  height: 30px;
  margin: 0;
  padding: 0 var(--ag-space-8);
  border: 1px solid var(--ag-g3-border);
  border-radius: 999px;
  background: var(--ag-g3-fill);
  color: var(--ag-text-secondary, #4b5873);
  font-family: inherit;
  font-size: var(--ag-size-body);
  line-height: 1;
  transition: background 140ms ease, color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}

.material-page :deep(.material-code-tabs .arco-tabs-tab:hover) {
  border-color: var(--ag-border-soft);
  background: var(--ag-bg-hover);
  color: var(--ag-text-primary, #14233f);
}

.material-page :deep(.material-code-tabs .arco-tabs-tab.arco-tabs-tab-active),
.material-page :deep(.material-code-tabs .arco-tabs-tab.arco-tabs-tab-active:hover) {
  border-color: transparent;
  background: var(--ag-gradient-action, linear-gradient(110deg, #7144d6, #3856cc));
  box-shadow: none;
  color: var(--ag-text-on-action);
}

@media (max-width: 767px) {
  .material-lab {
    grid-template-columns: 1fr;
  }

  .material-stage {
    min-height: 300px;
    padding: var(--ag-space-48) var(--ag-space-8) var(--ag-space-24);
  }
}

@media (max-width: 575px) {
  .lab-slider-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .material-page :deep(.material-presets .arco-radio-button),
  .material-page :deep(.lab-reset.arco-btn),
  .material-page :deep(.material-code-tabs .arco-tabs-tab) {
    transition: none;
  }
}
</style>
