<script setup>
import { computed, ref } from "vue";

const options = [
  { id: "relaxed", label: "舒展", desc: "正文 22px 行高 · 区块间距 24px" },
  { id: "balanced", label: "均衡", desc: "正文 20px 行高 · 区块间距 16px" },
  { id: "compact", label: "紧凑", desc: "正文 18px 行高 · 区块间距 8px" },
];
const value = ref("balanced");
const disabled = ref(false);
const current = computed(() => options.find((option) => option.id === value.value));
</script>

<template>
  <div class="demo">
    <div class="radio-set" role="group" aria-labelledby="demo-density-label">
      <span id="demo-density-label" class="field-label">内容密度</span>
      <a-radio-group
        v-model="value"
        class="density-group"
        direction="vertical"
        :disabled="disabled"
        aria-labelledby="demo-density-label"
      >
        <a-radio
          v-for="option in options"
          :key="option.id"
          :value="option.id"
          class="density-radio"
          :class="{ 'is-checked': value === option.id }"
        >
          <span class="radio-copy">
            <strong>{{ option.label }}</strong>
            <small>{{ option.desc }}</small>
          </span>
        </a-radio>
      </a-radio-group>
    </div>
    <div class="demo-foot">
      <span class="demo-note">当前：{{ current?.label }} · {{ current?.desc }}</span>
      <a-checkbox v-model="disabled">禁用</a-checkbox>
    </div>
  </div>
</template>

<style scoped>
.density-group {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  width: 100%;
}

.density-radio {
  display: flex;
  align-items: flex-start;
  width: 100%;
  margin: 0;
  padding: var(--ag-space-8) var(--ag-space-8);
  border: 1.5px solid rgba(115, 127, 154, 0.22);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.52);
  transition: border-color 140ms ease, background 140ms ease, box-shadow 140ms ease;
}

.density-radio:hover {
  background: rgba(255, 255, 255, 0.8);
}

.density-radio.is-checked {
  border-color: rgba(93, 110, 252, 0.56);
  background: rgba(238, 241, 255, 0.9);
}

.density-radio :deep(.arco-radio-icon) {
  margin-top: var(--ag-space-4);
}

.density-radio :deep(.arco-radio-label) {
  display: block;
  min-width: 0;
  white-space: normal;
}

.density-group :deep(.arco-radio-disabled) {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
