<template>
  <header class="page-head">
    <div class="page-head-copy">
      <div v-if="$slots.eyebrow || eyebrow" class="eyebrow">
        <slot name="eyebrow">{{ eyebrow }}</slot>
      </div>
      <div class="page-title-row">
        <h1>{{ title }}</h1>
        <span v-if="badge" class="pill pill-soft">{{ badge }}</span>
      </div>
      <p v-if="description" class="page-desc">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="page-head-actions"><slot name="actions" /></div>
  </header>
</template>

<script setup>
defineProps({
  eyebrow: { type: String, default: "" },
  title: { type: String, required: true },
  badge: { type: String, default: "" },
  description: { type: String, default: "" },
});
</script>
