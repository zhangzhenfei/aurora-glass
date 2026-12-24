<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { Minus, Plus } from "lucide-vue-next";
import { clamp, glassStyle } from "../../shared/ui.js";
import { useTheme } from "../../shared/theme.js";

const { activeMaterials } = useTheme();
const panel = computed(() => activeMaterials.value.find((item) => item.id === "G2"));
const value = ref(panel.value.blur);
const sliderWrap = ref(null);
const preview = computed(() =>
  glassStyle({
    ...panel.value,
    blur: value.value,
  }),
);

function update(next) {
  value.value = clamp(Number(next) || 0, 0, 64);
}

function formatTooltip(current) {
  return `${current}px`;
}

function syncSliderA11y() {
  sliderWrap.value
    ?.querySelector(".arco-slider-btn")
    ?.setAttribute("aria-labelledby", "demo-blur-label");
}

function handleKeydown(event) {
  if (!event.target.closest?.(".arco-slider-btn")) return;
  let next = null;
  if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = value.value - 1;
  else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = value.value + 1;
  else if (event.key === "PageDown") next = value.value - 4;
  else if (event.key === "PageUp") next = value.value + 4;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = 64;
  if (next === null) return;
  event.preventDefault();
  update(next);
}

onMounted(() => nextTick(syncSliderA11y));
</script>

<template>
  <div class="demo">
    <div class="slider-head">
      <span id="demo-blur-label" class="field-label">背景模糊强度</span>
      <span class="value-badge">{{ value }}px</span>
    </div>
    <div class="slider-row" role="group" aria-labelledby="demo-blur-label">
      <a-button
        class="icon-step"
        type="secondary"
        shape="circle"
        size="small"
        aria-label="减少 4px"
        @click="update(value - 4)"
      >
        <template #icon><Minus :size="15" /></template>
      </a-button>
      <div ref="sliderWrap" class="slider-control" @keydown="handleKeydown">
        <a-slider
          class="demo-slider"
          :model-value="value"
          :min="0"
          :max="64"
          :step="1"
          :format-tooltip="formatTooltip"
          @update:model-value="update"
        />
      </div>
      <a-button
        class="icon-step"
        type="secondary"
        shape="circle"
        size="small"
        aria-label="增加 4px"
        @click="update(value + 4)"
      >
        <template #icon><Plus :size="15" /></template>
      </a-button>
    </div>
    <div class="slider-ticks" aria-hidden="true">
      <span>0 清晰</span>
      <span>32 中等</span>
      <span>64 柔化</span>
    </div>
    <div class="slider-preview-row">
      <div class="slider-preview" style="background-image: url(/aurora.webp)">
        <div class="slider-preview-chip" :style="preview">模糊 {{ value }}px</div>
      </div>
      <div class="demo-actions">
        <a-button
          v-for="preset in [0, panel.blur, 48]"
          :key="preset"
          :type="value === preset ? 'primary' : 'secondary'"
          size="small"
          @click="update(preset)"
        >
          {{ preset }}px
        </a-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.slider-control {
  flex: 1;
  display: flex;
  align-items: center;
  min-width: 0;
}

.demo-slider {
  width: 100%;
  margin: 0;
}

.icon-step.arco-btn {
  flex: none;
}

.demo-slider :deep(.arco-slider-btn:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 3px;
}
</style>
