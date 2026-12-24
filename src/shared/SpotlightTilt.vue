<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  as: { type: String, default: "div" },
  maxTilt: { type: Number, default: 3 },
  lift: { type: Number, default: 4 },
  focusEffect: { type: Boolean, default: true },
  replaySignal: { type: Number, default: 0 },
});

const emit = defineEmits(["pointermove", "pointerleave", "pointercancel", "focus", "blur"]);
const node = ref(null);
const motion = ref({
  raf: 0,
  last: 0,
  pointer: false,
  focused: false,
  px: 0.5,
  py: 0.5,
  mx: 0.5,
  my: 0.5,
  rx: 0,
  ry: 0,
  lift: 0,
  glow: 0,
  replaying: false,
  replayStart: 0,
  replayReturn: 520,
});

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function coarsePointer() {
  return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
}

function touchInput(event) {
  return event.pointerType === "touch" || coarsePointer() || window.matchMedia?.("(hover: none)").matches;
}

function write() {
  const element = node.value;
  if (!element) return;
  const current = motion.value;
  element.style.setProperty("--ag-mx", `${(current.mx * 100).toFixed(1)}%`);
  element.style.setProperty("--ag-my", `${(current.my * 100).toFixed(1)}%`);
  element.style.setProperty("--ag-rx", `${current.rx.toFixed(3)}deg`);
  element.style.setProperty("--ag-ry", `${current.ry.toFixed(3)}deg`);
  element.style.setProperty("--ag-lift", `${current.lift.toFixed(2)}px`);
  element.style.setProperty("--ag-glow", current.glow.toFixed(3));
}

function step(now) {
  const current = motion.value;
  if (current.replaying) {
    const sinceStart = Math.max(0, now - current.replayStart);
    const enterDuration = 220;
    const returnDuration = current.replayReturn;
    if (sinceStart < enterDuration) {
      const progress = sinceStart / enterDuration;
      const easeIn = 1 - Math.pow(1 - progress, 3);
      current.rx = 2.6 * easeIn;
      current.ry = 3 * easeIn;
      current.mx = 0.5 + 0.32 * easeIn;
      current.my = 0.5 - 0.28 * easeIn;
      current.lift = props.lift * easeIn;
      current.glow = easeIn;
    } else if (sinceStart < enterDuration + returnDuration) {
      const progress = (sinceStart - enterDuration) / returnDuration;
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const falloff = Math.exp(-4 * progress) * Math.cos(Math.PI * 2 * progress);
      current.rx = 2.6 * falloff;
      current.ry = 3 * falloff;
      current.lift = props.lift * Math.max(0, falloff);
      current.glow = Math.max(0, falloff);
      current.mx = 0.82 - 0.32 * easeOut;
      current.my = 0.22 + 0.28 * easeOut;
    } else {
      current.rx = 0;
      current.ry = 0;
      current.mx = 0.5;
      current.my = 0.5;
      current.lift = 0;
      current.glow = 0;
      current.replaying = false;
      write();
      current.raf = 0;
      return;
    }
    write();
    current.raf = requestAnimationFrame(step);
    return;
  }
  const frameDelta = Math.min(48, now - (current.last || now) || 16);
  current.last = now;
  const active = current.pointer || current.focused;
  const target = current.pointer
    ? {
        mx: current.px,
        my: current.py,
        rx: -(current.py - 0.5) * 2 * props.maxTilt,
        ry: (current.px - 0.5) * 2 * props.maxTilt,
        lift: props.lift,
        glow: 1,
      }
    : current.focused
      ? { mx: 0.5, my: 0.5, rx: 0, ry: 0, lift: 2, glow: 0.78 }
      : { mx: current.mx, my: current.my, rx: 0, ry: 0, lift: 0, glow: 0 };
  const blend = 1 - Math.exp(-frameDelta / (active ? 55 : 90));
  current.mx += (target.mx - current.mx) * blend;
  current.my += (target.my - current.my) * blend;
  current.rx += (target.rx - current.rx) * blend;
  current.ry += (target.ry - current.ry) * blend;
  current.lift += (target.lift - current.lift) * blend;
  current.glow += (target.glow - current.glow) * blend;
  const settled =
    Math.abs(target.mx - current.mx) < 0.002 &&
    Math.abs(target.my - current.my) < 0.002 &&
    Math.abs(target.rx - current.rx) < 0.02 &&
    Math.abs(target.ry - current.ry) < 0.02 &&
    Math.abs(target.lift - current.lift) < 0.03 &&
    Math.abs(target.glow - current.glow) < 0.01;
  if (settled) {
    Object.assign(current, target);
    write();
    current.raf = 0;
    return;
  }
  write();
  current.raf = requestAnimationFrame(step);
}

function kick() {
  const current = motion.value;
  if (!current.raf) {
    current.last = 0;
    current.raf = requestAnimationFrame(step);
  }
}

function startReplay() {
  const element = node.value;
  if (!element || reducedMotion()) return;
  const current = motion.value;
  current.pointer = false;
  current.focused = false;
  current.replaying = true;
  current.replayStart = performance.now();
  current.replayReturn = parseFloat(getComputedStyle(element).getPropertyValue("--ag-motion-return")) || 520;
  if (current.raf) cancelAnimationFrame(current.raf);
  current.last = 0;
  current.raf = requestAnimationFrame(step);
}

watch(
  () => props.replaySignal,
  (value) => {
    if (value > 0) startReplay();
  },
);

onMounted(() => {
  if (props.replaySignal > 0) startReplay();
});

onBeforeUnmount(() => cancelAnimationFrame(motion.value.raf));

function handlePointerMove(event) {
  emit("pointermove", event);
  if (reducedMotion() || touchInput(event)) return;
  const rect = node.value?.getBoundingClientRect();
  if (!rect?.width || !rect?.height) return;
  const current = motion.value;
  current.pointer = true;
  current.px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  current.py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  kick();
}

function handlePointerLeave(event) {
  emit("pointerleave", event);
  motion.value.pointer = false;
  kick();
}

function handlePointerCancel(event) {
  emit("pointercancel", event);
  motion.value.pointer = false;
  kick();
}

function handleFocus(event) {
  emit("focus", event);
  if (reducedMotion() || coarsePointer() || !props.focusEffect || !event.currentTarget.matches?.(":focus-visible")) return;
  motion.value.focused = true;
  kick();
}

function handleBlur(event) {
  emit("blur", event);
  motion.value.focused = false;
  kick();
}
</script>

<template>
  <component
    :is="as"
    ref="node"
    class="ag-spotlight"
    v-bind="$attrs"
    @pointermove="handlePointerMove"
    @pointerleave="handlePointerLeave"
    @pointercancel="handlePointerCancel"
    @focus="handleFocus"
    @blur="handleBlur"
  >
    <slot />
  </component>
</template>
