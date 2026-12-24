<script setup>
import CopyButton from "./CopyButton.vue";

defineProps({
  code: { type: String, default: "" },
  title: { type: String, default: "示例代码" },
  language: { type: String, default: "html" },
  maxHeight: { type: [Number, String], default: 320 },
  copyLabel: { type: String, default: "复制代码" },
  copyToast: { type: String, default: "已复制示例代码" },
  className: { type: String, default: "" },
});
</script>

<template>
  <div class="code-block" :class="className">
    <div class="code-head">
      <div class="code-title">
        <span class="code-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>{{ title }}</span>
        <span class="code-lang">{{ language }}</span>
      </div>
      <CopyButton :text="code" :label="copyLabel" copied-label="已复制" :toast="copyToast" />
    </div>
    <pre class="code-pre" :style="{ maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }" tabindex="0"><code>{{ code }}</code></pre>
  </div>
</template>
