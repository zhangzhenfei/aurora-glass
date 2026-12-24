<template>
  <div class="section-head" :id="id">
    <div class="section-head-title">
      <h2>{{ title }}</h2>
      <span v-if="hint">{{ hint }}</span>
    </div>
    <slot name="action" />
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  hint: { type: String, default: "" },
  id: { type: String, default: "" },
});
</script>
