<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useTheme } from "../../shared/theme.js";
import { RefreshCw, Sparkles } from "lucide-vue-next";

const { activeMaterials } = useTheme();
const panel = computed(() => activeMaterials.value.find((item) => item.id === "G2"));
const loading = ref(true);
let timer = null;

function start() {
  window.clearTimeout(timer);
  loading.value = true;
  timer = window.setTimeout(() => {
    timer = null;
    loading.value = false;
  }, 1400);
}

onMounted(start);
onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <div class="demo">
    <div class="skeleton-card" :aria-busy="loading" aria-live="polite">
      <a-skeleton :loading="loading" animation>
        <span class="sr-only" role="status">正在加载材质面板…</span>
        <div class="skeleton-layout" aria-hidden="true">
          <a-skeleton-shape class="sk sk-thumb" shape="square" size="large" />
          <div class="sk-lines">
            <a-skeleton-line
              :rows="3"
              :widths="['60%', '90%', '40%']"
              :line-height="12"
              :line-spacing="8"
            />
          </div>
        </div>
        <div class="sk-stats" aria-hidden="true">
          <a-skeleton-shape class="sk sk-block" shape="square" />
          <a-skeleton-shape class="sk sk-block" shape="square" />
          <a-skeleton-shape class="sk sk-block" shape="square" />
        </div>
        <template #content>
          <span class="sr-only" role="status">材质面板加载完成</span>
          <div class="skeleton-loaded">
            <div class="skeleton-thumb" style="background-image: url(/aurora.webp)">
              <Sparkles :size="20" aria-hidden="true" />
            </div>
            <div>
              <strong>G2 内容面板</strong>
              <p>填充 {{ panel.fill }}% · 模糊 {{ panel.blur }}px · 圆角 {{ panel.radius }}px</p>
              <div class="chip-row">
                <span class="pill pill-success">已就绪</span>
                <span class="pill">{{ panel.blur }}px 模糊</span>
              </div>
            </div>
          </div>
          <div class="skeleton-stats">
            <div><small>填充</small><strong>{{ panel.fill }}%</strong></div>
            <div><small>描边</small><strong>{{ panel.border }}%</strong></div>
            <div><small>圆角</small><strong>{{ panel.radius }}px</strong></div>
          </div>
        </template>
      </a-skeleton>
    </div>
    <div class="demo-foot">
      <span class="demo-note">
        {{ loading ? "加载中，骨架屏保持结构稳定" : "加载完成，内容替换无跳动" }}
      </span>
      <a-button type="primary" size="small" @click="start">
        <template #icon><RefreshCw :size="13" /></template>
        重新加载
      </a-button>
    </div>
  </div>
</template>

<style scoped>
.skeleton-card :deep(.arco-skeleton) {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
}

.skeleton-layout .sk-thumb {
  width: 64px;
  height: 64px;
  border-radius: 14px;
}

.skeleton-layout .sk-lines {
  gap: 0;
}

.skeleton-layout :deep(.arco-skeleton-line-row) {
  border-radius: 6px;
}

.sk-stats .sk-block {
  width: 100%;
  height: 42px;
  border-radius: 11px;
}

.skeleton-loaded :deep(.chip-row) {
  flex-wrap: wrap;
}
</style>
