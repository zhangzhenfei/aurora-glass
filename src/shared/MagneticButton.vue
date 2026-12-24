<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  replaySignal: { type: Number, default: 0 },
});
const emit = defineEmits(["pointermove", "pointerleave", "pointercancel"]);
const button = ref(null);
const inner = ref(null);
const frame = ref({ raf: 0, x: 0, y: 0 });
let previewTimers = [];

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function touchInput(event) {
  return event.pointerType === "touch" || window.matchMedia?.("(hover: none)").matches;
}

function flush() {
  const current = frame.value;
  current.raf = 0;
  inner.value?.style.setProperty("transform", `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`);
}

function schedule() {
  if (frame.value.raf) return;
  frame.value.raf = requestAnimationFrame(flush);
}

function clearPreview() {
  previewTimers.forEach((timer) => window.clearTimeout(timer));
  previewTimers = [];
  if (button.value) delete button.value.dataset.preview;
}

function reset() {
  clearPreview();
  const current = frame.value;
  current.x = 0;
  current.y = 0;
  if (current.raf) {
    cancelAnimationFrame(current.raf);
    current.raf = 0;
  }
  if (button.value) button.value.dataset.returning = "true";
  inner.value?.style.setProperty("transform", "translate3d(0px, 0px, 0)");
}

function startPreview() {
  const element = button.value;
  if (!element || reducedMotion()) return;
  clearPreview();
  const current = frame.value;
  current.x = 4;
  current.y = -2;
  delete element.dataset.returning;
  element.dataset.preview = "true";
  schedule();
  previewTimers.push(
    window.setTimeout(() => {
      const target = button.value;
      if (!target) return;
      frame.value.x = 0;
      frame.value.y = 0;
      target.dataset.returning = "true";
      schedule();
      previewTimers.push(
        window.setTimeout(() => {
          if (button.value) delete button.value.dataset.preview;
          if (button.value) delete button.value.dataset.returning;
        }, 520),
      );
    }, 220),
  );
}

watch(
  () => props.replaySignal,
  (value) => {
    if (value > 0) startPreview();
  },
);

onMounted(() => {
  if (props.replaySignal > 0) startPreview();
});

onBeforeUnmount(() => {
  clearPreview();
  cancelAnimationFrame(frame.value.raf);
  frame.value.raf = 0;
});

function handlePointerMove(event) {
  emit("pointermove", event);
  if (reducedMotion() || touchInput(event)) return;
  clearPreview();
  const rect = button.value?.getBoundingClientRect();
  if (!rect?.width || !rect?.height) return;
  const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
  const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
  if (button.value) delete button.value.dataset.returning;
  frame.value.x = Math.min(1, Math.max(-1, dx)) * 4;
  frame.value.y = Math.min(1, Math.max(-1, dy)) * 4;
  schedule();
}

function handlePointerLeave(event) {
  emit("pointerleave", event);
  reset();
}

function handlePointerCancel(event) {
  emit("pointercancel", event);
  reset();
}
</script>

<template>
  <button
    ref="button"
    type="button"
    class="ag-magnet"
    v-bind="$attrs"
    @pointermove="handlePointerMove"
    @pointerleave="handlePointerLeave"
    @pointercancel="handlePointerCancel"
  >
    <span ref="inner" class="ag-magnet-inner"><slot /></span>
  </button>
</template>
