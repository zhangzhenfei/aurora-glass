<script setup>
import './aurora-glass.css'
defineProps({ palette: { type: String, default: 'forest-dark' } })
</script>

<template>
  <section class="ag-canvas" :data-ag-palette="palette" style="padding:var(--ag-space-24)">
    <form class="ag-glass ag-g2 ag-form-row" style="padding:var(--ag-space-16)">
      <label class="ag-label">工作邮箱
        <input class="ag-field" type="email" name="email">
      </label>
      <button class="ag-btn ag-primary" type="reset">重置</button>
    </form>
  </section>
</template>