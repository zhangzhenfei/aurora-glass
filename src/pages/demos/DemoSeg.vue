<script setup>
defineProps({
  modelValue: { type: [String, Number, Boolean], required: true },
  options: { type: Array, default: () => [] },
  label: { type: String, default: "选项" },
  size: { type: String, default: "small" },
});

const emit = defineEmits(["update:modelValue"]);
</script>

<template>
  <div class="demo-seg-wrap" role="group" :aria-label="label">
    <a-radio-group
      :model-value="modelValue"
      type="button"
      :size="size"
      @update:model-value="emit('update:modelValue', $event)"
    >
      <a-radio v-for="[value, text] in options" :key="value" :value="value">
        {{ text }}
      </a-radio>
    </a-radio-group>
  </div>
</template>

<style scoped>
.demo-seg-wrap {
  display: inline-flex;
  max-width: 100%;
}

.demo-seg-wrap :deep(.arco-radio-group-button) {
  flex-wrap: wrap;
}
</style>
