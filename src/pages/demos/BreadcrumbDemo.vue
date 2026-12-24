<script setup>
import { computed, ref } from "vue";

const trail = [
  { id: "home", label: "设计系统" },
  { id: "components", label: "组件" },
  { id: "nav", label: "导航与展示" },
  { id: "crumb", label: "面包屑" },
];
const depth = ref(trail.length);
const current = computed(() => trail[depth.value - 1]);
const visibleTrail = computed(() => trail.slice(0, depth.value));
</script>

<template>
  <div class="demo">
    <div class="demo-stage demo-stage-col">
      <nav class="demo-breadcrumb-nav" aria-label="面包屑示例">
        <a-breadcrumb>
          <a-breadcrumb-item v-for="(item, index) in visibleTrail" :key="item.id">
            <span v-if="index === depth - 1" class="crumb-current" aria-current="page">
              {{ item.label }}
            </span>
            <a-button
              v-else
              type="text"
              size="mini"
              class="crumb-link"
              @click="depth = index + 1"
            >
              {{ item.label }}
            </a-button>
          </a-breadcrumb-item>
        </a-breadcrumb>
      </nav>
      <div class="crumb-demo-current">
        <span class="pill pill-soft">当前层级：{{ current.label }}</span>
        <a-button
          v-if="depth < trail.length"
          type="secondary"
          size="small"
          @click="depth = trail.length"
        >
          回到末级
        </a-button>
      </div>
    </div>
    <div class="demo-foot">
      <span class="demo-note">点击上级节点逐级返回</span>
    </div>
  </div>
</template>

<style scoped>
.demo-breadcrumb-nav {
  max-width: 100%;
}

.demo-breadcrumb-nav :deep(.arco-breadcrumb) {
  flex-wrap: wrap;
  row-gap: var(--ag-space-4);
  margin: 0;
  padding: 0;
}

.demo-breadcrumb-nav :deep(.arco-breadcrumb-item) {
  display: inline-flex;
  align-items: center;
}

</style>
