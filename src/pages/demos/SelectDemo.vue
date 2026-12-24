<script setup>
import { computed, ref } from "vue";

const options = [
  { value: "glass", label: "玻璃拟态", hint: "通透白描边 · 适合工作台" },
  { value: "minimal", label: "极简线条", hint: "克制留白 · 适合数据面板" },
  { value: "tech", label: "科技仪表", hint: "清晰刻度 · 适合监控页" },
  { value: "vivid", label: "活力渐变", hint: "高饱和渐变 · 适合品牌页" },
];
const value = ref("glass");
const disabled = ref(false);
const current = computed(() => options.find((option) => option.value === value.value) || options[0]);
</script>

<template>
  <div class="demo">
    <div class="field-block">
      <span id="demo-style-label" class="field-label">视觉风格</span>
      <a-select
        v-model="value"
        class="demo-select"
        size="large"
        :options="options"
        :disabled="disabled"
        aria-labelledby="demo-style-label"
      />
      <p class="field-help">
        当前选择：<strong>{{ current.label }}</strong> · {{ current.hint }}
      </p>
    </div>
    <div class="demo-foot">
      <span class="demo-note">Arco Select · 支持方向键切换与键盘确认</span>
      <a-checkbox v-model="disabled">禁用</a-checkbox>
    </div>
  </div>
</template>

<style scoped>
.demo-select {
  width: 100%;
}

</style>
