<script setup>
import { nextTick, onMounted, onUpdated, ref } from "vue";
import { Check, RotateCcw } from "lucide-vue-next";

const initial = [
  { id: "glass", label: "玻璃拟态", tone: "brand" },
  { id: "ai", label: "AI 生成", tone: "violet" },
  { id: "done", label: "已验收", tone: "success" },
  { id: "todo", label: "待补充", tone: "warning" },
];
const tags = ref(initial.map((tag) => ({ ...tag })));
const selected = ref(["glass"]);
const stageRef = ref(null);

function isSelected(id) {
  return selected.value.includes(id);
}

function toggle(id, checked) {
  if (checked) {
    if (!selected.value.includes(id)) selected.value = [...selected.value, id];
  } else {
    selected.value = selected.value.filter((item) => item !== id);
  }
}

function remove(id) {
  tags.value = tags.value.filter((tag) => tag.id !== id);
  selected.value = selected.value.filter((item) => item !== id);
}

function reset() {
  tags.value = initial.map((tag) => ({ ...tag }));
  selected.value = ["glass"];
}

function handleTagKeydown(event, tag) {
  const on = isSelected(tag.id);
  if (event.target.closest?.(".arco-tag-close-btn")) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      remove(tag.id);
    }
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggle(tag.id, !on);
  } else if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    remove(tag.id);
  }
}

function syncCloseButtons() {
  const root = stageRef.value;
  if (!root) return;
  root.querySelectorAll(".arco-tag").forEach((node) => {
    const label = node.querySelector(".demo-tag-text")?.textContent.trim() || "标签";
    const close = node.querySelector(".arco-tag-close-btn");
    if (close) {
      close.tabIndex = 0;
      close.setAttribute("aria-label", `移除 ${label}`);
    }
  });
}

onMounted(() => nextTick(syncCloseButtons));
onUpdated(() => nextTick(syncCloseButtons));
</script>

<template>
  <div class="demo">
    <div ref="stageRef" class="tag-stage">
      <div class="tag-row" role="group" aria-label="材质标签">
        <span v-if="tags.length === 0" class="demo-note">标签已全部移除</span>
        <a-tag
          v-for="tag in tags"
          :key="tag.id"
          size="large"
          :class="[`tag-${tag.tone}`, { 'is-selected': isSelected(tag.id) }]"
          checkable
          closable
          :checked="isSelected(tag.id)"
          role="checkbox"
          :aria-checked="isSelected(tag.id)"
          :aria-label="tag.label"
          tabindex="0"
          @check="(checked) => toggle(tag.id, checked)"
          @close="remove(tag.id)"
          @keydown="handleTagKeydown($event, tag)"
        >
          <Check
            v-if="isSelected(tag.id)"
            :size="12"
            :stroke-width="2.4"
            aria-hidden="true"
          />
          <span class="demo-tag-text">{{ tag.label }}</span>
        </a-tag>
      </div>
      <p class="demo-note">
        点击标签切换选中，点击 × 或按 Delete 移除；已选 {{ selected.length }} 项
      </p>
    </div>
    <div class="demo-foot">
      <a-button type="secondary" size="small" @click="reset">
        <template #icon><RotateCcw :size="13" /></template>
        恢复标签
      </a-button>
    </div>
  </div>
</template>

<style scoped>
.tag-row :deep(.arco-tag) {
  cursor: pointer;
  gap: var(--ag-space-4);
}

.tag-row :deep(.arco-tag-checked) {
  color: var(--ag-action-blue, #3856cc);
  background: rgba(93, 110, 252, 0.12);
  border-color: rgba(93, 110, 252, 0.28);
}

.tag-row :deep(.is-selected.arco-tag) {
  box-shadow: inset 0 0 0 1.5px currentColor;
}

.tag-row :deep(.arco-tag-close-btn) {
  display: inline-grid;
  place-items: center;
  width: 18px;
  height: 18px;
  margin-left: var(--ag-space-4);
  border-radius: 50%;
}

.tag-row :deep(.arco-tag-close-btn:hover) {
  background: rgba(20, 35, 63, 0.08);
}

.tag-row :deep(.arco-tag-close-btn:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 1px;
}

.tag-row :deep(.tag-violet) {
  color: #6b45c7;
}

.tag-row :deep(.tag-violet.arco-tag-checked) {
  color: #6b45c7;
  background: rgba(158, 125, 251, 0.16);
  border-color: rgba(158, 125, 251, 0.32);
}

.tag-row :deep(.tag-success) {
  color: var(--ag-success, #08634c);
}

.tag-row :deep(.tag-success.arco-tag-checked) {
  color: var(--ag-success, #08634c);
  background: rgba(8, 99, 76, 0.1);
  border-color: rgba(8, 99, 76, 0.24);
}

.tag-row :deep(.tag-warning) {
  color: var(--ag-warning, #864400);
}

.tag-row :deep(.tag-warning.arco-tag-checked) {
  color: var(--ag-warning, #864400);
  background: rgba(134, 68, 0, 0.1);
  border-color: rgba(134, 68, 0, 0.24);
}

.tag-row :deep(.arco-tag:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}
</style>
