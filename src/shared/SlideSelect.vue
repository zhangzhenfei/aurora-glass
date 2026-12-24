<script setup>
import { nextTick, ref } from "vue";

const props = defineProps({
  items: { type: Array, default: () => [] },
  selected: { type: Number, default: 0 },
  reveal: { type: Boolean, default: false },
  label: { type: String, default: "可选择列表" },
});
const emit = defineEmits(["select"]);
const rows = ref([]);

function setRow(element, index) {
  if (element) rows.value[index] = element;
}

function move(next) {
  const index = (next + props.items.length) % props.items.length;
  emit("select", index);
  nextTick(() => rows.value[index]?.focus());
}

function handleKeydown(event) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    move(props.selected + 1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    move(props.selected - 1);
  } else if (event.key === "Home") {
    event.preventDefault();
    move(0);
  } else if (event.key === "End") {
    event.preventDefault();
    move(props.items.length - 1);
  }
}
</script>

<template>
  <div class="motion-list" role="listbox" :aria-label="label" @keydown="handleKeydown">
    <span class="motion-list-thumb" aria-hidden="true" :style="{ '--motion-index': selected }" />
    <button
      v-for="(item, index) in items"
      :key="item.id"
      :ref="(element) => setRow(element, index)"
      type="button"
      role="option"
      :aria-selected="index === selected"
      :tabindex="index === selected ? 0 : -1"
      :class="reveal ? 'motion-list-row ag-reveal' : 'motion-list-row'"
      :style="reveal ? { '--ag-index': Math.min(index, 4) } : undefined"
      @click="emit('select', index)"
    >
      <span class="motion-list-dot" aria-hidden="true" />
      <span>{{ item.label }}</span>
      <em v-if="item.meta">{{ item.meta }}</em>
    </button>
  </div>
</template>
