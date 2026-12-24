<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { Sparkles } from "lucide-vue-next";
import { glassStyle } from "../../shared/ui.js";
import { useTheme } from "../../shared/theme.js";

const { activeMaterials } = useTheme();
const panel = computed(() => activeMaterials.value.find((item) => item.id === "G2"));
const highlight = ref(true);
const shadow = ref(true);
const busy = ref(false);
let timer = null;

const preview = computed(() =>
  glassStyle({
    ...panel.value,
    shadow: shadow.value ? panel.value.shadow : "none",
    highlight: highlight.value,
  }),
);

function startBusy(value) {
  if (!value || busy.value) return;
  busy.value = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    busy.value = false;
  }, 900);
}

onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <div class="demo">
    <div class="switch-layout">
      <div class="switch-list">
        <div class="switch-row">
          <span>
            <strong>顶部高光</strong>
            <small>保留玻璃边缘的折射亮线</small>
          </span>
          <a-switch v-model="highlight" aria-label="顶部高光" />
        </div>
        <div class="switch-row">
          <span>
            <strong>层级柔影</strong>
            <small>关闭后移除投影</small>
          </span>
          <a-switch v-model="shadow" aria-label="层级柔影" />
        </div>
        <div class="switch-row">
          <span>
            <strong>保存中状态</strong>
            <small>提交时锁定重复切换</small>
          </span>
          <a-switch
            :model-value="busy"
            :loading="busy"
            :disabled="busy"
            aria-label="保存中状态"
            @change="startBusy"
          />
        </div>
      </div>
      <div class="switch-preview" style="background-image: url(/aurora.webp)">
        <div class="switch-preview-card" :style="preview">
          <Sparkles :size="15" />
          <span>材质预演</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.switch-row :deep(.arco-switch) {
  flex: none;
}
</style>
