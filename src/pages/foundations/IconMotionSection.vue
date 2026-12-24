<script setup>
import { reactive, ref } from "vue";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Code2,
  Copy,
  Gem,
  Layers,
  LayoutGrid,
  Magnet,
  Monitor,
  Move,
  Play,
  RotateCcw,
  Ruler,
  Search,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Wand2,
  Wind,
  X,
} from "lucide-vue-next";
import { tokens } from "../../tokens.js";
import { copyText, notify } from "../../shared/ui.js";
import MagneticButton from "../../shared/MagneticButton.vue";
import PageHead from "../../shared/PageHead.vue";
import SectionHead from "../../shared/SectionHead.vue";
import SlideSelect from "../../shared/SlideSelect.vue";
import SpotlightTilt from "../../shared/SpotlightTilt.vue";

const MOTION_ITEMS = [
  { id: "glass", label: "玻璃卡片", meta: "G2" },
  { id: "float", label: "悬浮面板", meta: "G4" },
  { id: "action", label: "主操作按钮", meta: "Action" },
  { id: "field", label: "输入与筛选", meta: "Field" },
];

const DEMO_ICONS = [
  { name: "Sparkles", icon: Sparkles },
  { name: "Layers", icon: Layers },
  { name: "SlidersHorizontal", icon: SlidersHorizontal },
  { name: "Wand2", icon: Wand2 },
  { name: "LayoutGrid", icon: LayoutGrid },
  { name: "Ruler", icon: Ruler },
  { name: "Monitor", icon: Monitor },
  { name: "Copy", icon: Copy },
  { name: "Check", icon: Check },
  { name: "Search", icon: Search },
  { name: "Play", icon: Play },
  { name: "X", icon: X },
  { name: "Gem", icon: Gem },
  { name: "Table2", icon: Table2 },
  { name: "Wind", icon: Wind },
  { name: "Box", icon: Box },
  { name: "Code2", icon: Code2 },
  { name: "ArrowRight", icon: ArrowRight },
  { name: "ArrowUpRight", icon: ArrowUpRight },
];

const motionTokens = Object.entries(tokens).filter(([key]) => key.startsWith("motion-"));
const spring = String(tokens["motion-spring"] ?? "cubic-bezier(.2,1.32,.36,1)");

const runs = reactive({ card: 0, magnet: 0, list: 0 });
const selected = ref(0);
const magnetHits = ref(0);

function motionDuration(key, fallback) {
  return String(tokens[`motion-${key}`] ?? fallback);
}

function replay(key) {
  runs[key] += 1;
  if (key === "list") selected.value = 0;
}

async function copyIcon(name) {
  const snippet = `<${name} :size="18" :stroke-width="1.75" aria-hidden="true" />`;
  const ok = await copyText(snippet);
  notify(ok ? `已复制 <${name} /> 用法` : "复制失败，请手动复制", ok ? "success" : "danger");
}
</script>

<template>
  <div class="motion-page page-stack">
    <PageHead
      title="图标与动效"
      badge="Lucide 线性图标"
      description="全站只使用 Lucide 线性图标，统一 16 / 20 / 24px 与 1.5–2px 线宽；交互动效可实际体验高光跟随、磁吸与列表选择。仅品牌样例保留 3° 倾斜 / 4px 抬升，常规组件卡片只抬升 1px，减少动态时关闭位移与跟随。"
    >
      <template #eyebrow>
        <Sparkles :size="13" aria-hidden="true" /> FOUNDATIONS · 图标与动效
      </template>
    </PageHead>

    <section aria-label="交互动效展示">
      <SectionHead title="交互动效" hint="移入样例、靠近按钮或切换列表；每项均可重播" />
      <div class="motion-demo-grid">
        <div class="motion-card g-card">
          <div class="motion-card-head">
            <div>
              <strong>品牌倾斜样例</strong>
              <code>Spotlight + Tilt</code>
            </div>
            <a-button
              class="replay-btn"
              size="small"
              aria-label="重播品牌倾斜样例"
              @click="replay('card')"
            >
              <RotateCcw :size="14" aria-hidden="true" /> 重播
            </a-button>
          </div>
          <div class="motion-stage motion-stage-aurora" :style="{ backgroundImage: 'url(/aurora.webp)' }">
            <SpotlightTilt
              :replay-signal="runs.card"
              class="motion-try-card"
              tabindex="0"
              aria-label="品牌倾斜样例：高光跟随与轻微透视演示卡片"
            >
              <div class="motion-try-top">
                <span class="icon-bubble">
                  <Sparkles :size="17" aria-hidden="true" />
                </span>
                <span class="pill pill-soft">克制蓝紫高光</span>
              </div>
              <strong>极光浮层</strong>
              <small>仅本样例保留透视与抬升，常规卡片只做轻抬</small>
            </SpotlightTilt>
          </div>
        </div>

        <div class="motion-card g-card">
          <div class="motion-card-head">
            <div>
              <strong>磁吸按钮</strong>
              <code>Magnetic · 内容 4px / 命中区固定</code>
            </div>
            <a-button
              class="replay-btn"
              size="small"
              aria-label="重播磁吸按钮"
              @click="replay('magnet')"
            >
              <RotateCcw :size="14" aria-hidden="true" /> 重播
            </a-button>
          </div>
          <div class="motion-stage motion-stage-center">
            <MagneticButton
              :replay-signal="runs.magnet"
              class="motion-magnet"
              @click="magnetHits += 1"
            >
              <Magnet :size="15" aria-hidden="true" /> 靠近我
            </MagneticButton>
            <small class="motion-caption" aria-live="polite">
              命中区保持不动 · 已点击 {{ magnetHits }} 次
            </small>
          </div>
        </div>

        <div class="motion-card g-card">
          <div class="motion-card-head">
            <div>
              <strong>逐项浮现与滑动选中</strong>
              <code>Stagger 36ms + Spring thumb</code>
            </div>
            <a-button
              class="replay-btn"
              size="small"
              aria-label="重播逐项浮现列表"
              @click="replay('list')"
            >
              <RotateCcw :size="14" aria-hidden="true" /> 重播
            </a-button>
          </div>
          <div class="motion-stage motion-stage-list">
            <SlideSelect
              :key="runs.list"
              :items="MOTION_ITEMS"
              :selected="selected"
              :reveal="runs.list > 0"
              label="动效列表"
              @select="selected = $event"
            />
            <small class="motion-caption">↑ ↓ 切换 · 点击或触屏选择</small>
          </div>
        </div>
      </div>
      <div class="note-strip">
        <Move :size="15" aria-hidden="true" />
        <span>
          入场按每组前 5 项错峰 {{ motionDuration("stagger", "36ms") }}，回正
          {{ motionDuration("return", "520ms") }}；列表选择缓动
          <code>{{ spring }}</code>，减少动态时关闭位移与跟随。
        </span>
      </div>
    </section>

    <section aria-label="动效令牌">
      <SectionHead title="动效令牌" hint="来自 --ag-motion-*，按交互反馈强度分层" />
      <div class="motion-token-grid">
        <div v-for="[name, value] in motionTokens" :key="name" class="motion-token-card g-card">
          <span>{{ name.replace("motion-", "") }}</span>
          <code>{{ String(value) }}</code>
        </div>
      </div>
    </section>

    <section aria-label="图标规范">
      <SectionHead title="图标库" hint="点击图标复制 Vue 用法 · 线宽 1.5–2px" />
      <div class="icon-grid g-card">
        <a-button
          v-for="item in DEMO_ICONS"
          :key="item.name"
          class="icon-tile"
          :title="`复制 ${item.name} 用法`"
          :aria-label="`复制 ${item.name} 图标用法`"
          @click="copyIcon(item.name)"
        >
          <component :is="item.icon" :size="21" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ item.name }}</span>
        </a-button>
      </div>
      <div class="note-strip">
        <Sparkles :size="15" aria-hidden="true" />
        <span>独立图标按钮提供动作名称与焦点提示；纯装饰图标标记 aria-hidden；方向性图标随 RTL 镜像。</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.motion-page .motion-card-head :deep(.replay-btn) {
  flex: none;
}

.motion-page :deep(.icon-tile.arco-btn) {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--ag-space-8);
  width: 100%;
  height: auto;
  padding: var(--ag-space-8) var(--ag-space-8);
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--ag-text-secondary, #4b5873);
  font-family: inherit;
  font-size: var(--ag-size-body);
  font-weight: 400;
  line-height: 1.5715;
  white-space: normal;
  box-shadow: none;
  transition: background 140ms ease, color 140ms ease, border-color 140ms ease, transform 140ms ease, box-shadow 140ms ease;
}

.motion-page :deep(.icon-tile.arco-btn:hover) {
  border-color: #fff;
  background: rgba(255, 255, 255, 0.86);
  color: var(--ag-action-blue, #3856cc);
  transform: translateY(-1px);
  box-shadow: 0 8px 16px -12px rgba(60, 78, 170, 0.5);
}

.motion-page :deep(.icon-tile.arco-btn:active) {
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .motion-page :deep(.replay-btn),
  .motion-page :deep(.icon-tile.arco-btn) {
    transition: none;
  }
}
</style>
