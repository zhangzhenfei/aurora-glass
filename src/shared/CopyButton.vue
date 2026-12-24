<script setup>
import { onBeforeUnmount, ref } from "vue";
import { Check, Copy } from "lucide-vue-next";
import { copyText, notify } from "./ui.js";

const props = defineProps({
  text: { type: [String, Function], default: "" },
  label: { type: String, default: "复制" },
  copiedLabel: { type: String, default: "已复制" },
  toast: { type: String, default: "" },
  className: { type: String, default: "" },
  iconOnly: { type: Boolean, default: false },
  title: { type: String, default: "" },
  disabled: { type: Boolean, default: false },
  size: { type: String, default: "small" },
});

const state = ref("idle");
let timer = null;

onBeforeUnmount(() => window.clearTimeout(timer));

async function handleClick(event) {
  event.stopPropagation();
  const payload = typeof props.text === "function" ? props.text() : props.text;
  const ok = await copyText(payload);
  if (ok) {
    state.value = "done";
    if (props.toast) notify(props.toast, "success");
  } else {
    state.value = "error";
    notify("复制失败，请手动选择文本复制", "danger");
  }
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    state.value = "idle";
  }, 1600);
}
</script>

<template>
  <a-button
    class="copy-btn"
    :class="[iconOnly ? 'is-icon' : '', state === 'done' ? 'is-done' : '', className]"
    :size="size"
    :shape="iconOnly ? 'circle' : undefined"
    :title="title || label"
    :aria-label="title || label"
    :disabled="disabled"
    @click="handleClick"
  >
    <Check v-if="state === 'done'" :size="14" :stroke-width="2.2" />
    <Copy v-else :size="14" :stroke-width="1.9" />
    <span v-if="!iconOnly">{{ state === "done" ? copiedLabel : label }}</span>
  </a-button>
</template>
