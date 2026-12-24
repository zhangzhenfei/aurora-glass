<script setup>
import { computed, ref } from 'vue'
import { Button as AButton, Input as AInput, Checkbox as ACheckbox } from '@arco-design/web-vue'
import '@arco-design/web-vue/dist/arco.css'

const query = ref('')
const selected = ref(false)
const allowed = ref(false)
const locked = computed(() => !allowed.value || !selected.value)
</script>

<template>
  <main class="inbox">
    <h1>内容审核</h1>
    <label for="keyword">关键词</label>
    <a-input v-model="query" :input-attrs="{ id: 'keyword' }" allow-clear />
    <a-checkbox v-model="selected">季度采购记录</a-checkbox>
    <a-button type="primary" :disabled="locked">批准所选</a-button>
    <p>当前为只读账号，批准需要主管权限。</p>
  </main>
</template>

<style scoped>
.inbox { margin: 16px auto; max-width: 520px; padding: 16px; display: grid; gap: 16px; background: var(--color-bg-2); color: var(--color-text-1); }
.inbox h1 { margin: 0; font: 500 24px/32px system-ui; }
.inbox p { margin: 0; font: 14px/22px system-ui; color: var(--color-text-2); }
</style>
