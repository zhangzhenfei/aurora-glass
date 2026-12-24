<script>
export function scrollTokenValue(event) {
  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
  const value = event.currentTarget.querySelector(".scroll-value");
  if (!value || value.scrollHeight <= value.clientHeight) return;
  event.preventDefault();
  const line = parseFloat(getComputedStyle(value).lineHeight);
  value.scrollBy(0, event.key === "ArrowDown" ? line : -line);
}
</script>

<script setup>
import { Copy } from "lucide-vue-next";
import { copyText, notify } from "../../shared/ui.js";

const props = defineProps({
  name: { type: String, required: true },
  value: { type: [String, Number], default: "" },
});

async function copyToken() {
  const reference = `var(--ag-${props.name})`;
  const ok = await copyText(reference);
  notify(ok ? `已复制 ${reference}` : "复制失败，请手动复制", ok ? "success" : "danger");
}
</script>

<template>
  <a-button
    class="token-chip"
    size="medium"
    :title="`${name}: ${value}`"
    :aria-label="`复制 var(--ag-${name})，当前值 ${value}`"
    @keydown="scrollTokenValue"
    @click="copyToken"
  >
    <code>--ag-{{ name }}</code>
    <span :class="{ 'scroll-value': /^(g[1-4]-(fill|border|shadow)|font-(sans|mono))$/.test(name) }">{{ String(value) }}</span>
    <Copy :size="12" aria-hidden="true" />
  </a-button>
</template>
