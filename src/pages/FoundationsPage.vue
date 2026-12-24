<script setup>
import { computed } from "vue";
import ColorSection from "./foundations/ColorSection.vue";
import LayoutSection from "./foundations/LayoutSection.vue";
import MaterialSection from "./foundations/MaterialSection.vue";
import TypeSection from "./foundations/TypeSection.vue";
import IconMotionSection from "./foundations/IconMotionSection.vue";

const props = defineProps({
  section: { type: String, default: "color" },
});

const sections = {
  color: ColorSection,
  material: MaterialSection,
  type: TypeSection,
  layout: LayoutSection,
  "icon-motion": IconMotionSection,
};

const activeSection = computed(() => sections[props.section] || ColorSection);
</script>

<template>
  <div class="foundations-page">
    <component :is="activeSection" :key="section" />
  </div>
</template>

<style scoped>
.foundations-page :deep(.arco-btn-two-chinese-chars > *:not(svg)) {
  margin-right: 0;
  letter-spacing: normal;
}

.foundations-page :deep(.copy-btn.arco-btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ag-space-4);
  border-color: rgba(255, 255, 255, 0.9);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.62);
  color: var(--ag-text-secondary, #4b5873);
  white-space: nowrap;
  box-shadow: none;
  transition: background 140ms ease, color 140ms ease, border-color 140ms ease, transform 100ms ease;
}

.foundations-page :deep(.copy-btn.arco-btn:hover) {
  border-color: rgba(255, 255, 255, 0.96);
  background: #fff;
  color: var(--ag-text-primary, #14233f);
  box-shadow: none;
}

.foundations-page :deep(.copy-btn.arco-btn:active) {
  transform: scale(0.97);
}

.foundations-page :deep(.copy-btn.is-icon.arco-btn) {
  padding: 0;
  border-radius: 11px;
}

.foundations-page :deep(.copy-btn.is-done.arco-btn),
.foundations-page :deep(.copy-btn.is-done.arco-btn:hover) {
  border-color: rgba(8, 99, 76, 0.2);
  background: rgba(221, 246, 236, 0.95);
  color: var(--ag-success, #08634c);
  box-shadow: none;
}

.foundations-page :deep(.token-chip.arco-btn) {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--ag-space-8);
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border-color: rgba(255, 255, 255, 0.9);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.54);
  color: var(--ag-text-muted, #52607a);
  text-align: left;
  white-space: nowrap;
  box-shadow: none;
  transition: background 140ms ease, border-color 140ms ease;
}

.foundations-page :deep(.token-chip.arco-btn:hover) {
  border-color: rgba(93, 110, 252, 0.35);
  background: #fff;
  color: var(--ag-text-muted, #52607a);
  box-shadow: none;
}
</style>
