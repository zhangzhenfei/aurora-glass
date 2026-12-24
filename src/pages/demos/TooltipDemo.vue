<script setup>
import { computed, ref } from "vue";
import { useTheme } from "../../shared/theme.js";

const openId = ref("");
let lastTouchAt = 0;
const { activeMaterials } = useTheme();
const tips = computed(() => [
  { id: "copy", label: "复制 CSS", text: "复制当前演示材质的 CSS 片段", side: "top" },
  { id: "material", label: "材质说明", text: `G2 适合内容面板，填充 ${activeMaterials.value.find((item) => item.id === "G2").fill}%`, side: "bottom" },
  { id: "tokens", label: "变量提示", text: "使用 --ag-g2-fill 等语义变量", side: "right" },
]);

function show(id) {
  openId.value = id;
}

function hide(id) {
  if (openId.value === id) openId.value = "";
}

function toggle(id) {
  openId.value = openId.value === id ? "" : id;
}

function notePointer(event) {
  if (event.pointerType === "touch") lastTouchAt = Date.now();
}

function handleFocus(id) {
  if (Date.now() - lastTouchAt < 700) return;
  show(id);
}

function handlePointerEnter(event, id) {
  if (event.pointerType === "touch") return;
  show(id);
}

function handlePointerLeave(event, id) {
  if (event.pointerType === "touch") return;
  hide(id);
}
</script>

<template>
  <div class="demo">
    <div class="tooltip-stage">
      <a-tooltip
        v-for="tip in tips"
        :key="tip.id"
        :popup-visible="openId === tip.id"
        :position="tip.side"
        content-class="demo-tooltip-content"
      >
        <span
          class="tip-wrap"
          @pointerdown="notePointer"
          @pointerenter="handlePointerEnter($event, tip.id)"
          @pointerleave="handlePointerLeave($event, tip.id)"
          @focusin="handleFocus(tip.id)"
          @focusout="hide(tip.id)"
          @keydown.esc.stop="hide(tip.id)"
        >
          <a-button
            type="secondary"
            size="medium"
            :aria-expanded="openId === tip.id"
            :aria-describedby="openId === tip.id ? `demo-tip-${tip.id}` : undefined"
            @click="toggle(tip.id)"
          >
            {{ tip.label }}
          </a-button>
        </span>
        <template #content>
          <span :id="`demo-tip-${tip.id}`" role="tooltip">{{ tip.text }}</span>
        </template>
      </a-tooltip>
    </div>
    <div class="demo-foot">
      <span class="demo-note">悬停、键盘聚焦或触屏点击显示；按 Esc 关闭。</span>
    </div>
  </div>
</template>

<style scoped>
.tip-wrap :deep(.arco-btn) {
  white-space: nowrap;
}
</style>
