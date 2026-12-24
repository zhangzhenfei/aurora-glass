<script setup>
import { nextTick, onMounted, ref, watch } from "vue";
import { clamp } from "../../shared/ui.js";

const totalItems = 118;
const pageSize = 10;
const totalPages = Math.ceil(totalItems / pageSize);
const page = ref(3);
const pagerRef = ref(null);

function pagerNode() {
  return pagerRef.value?.$el || null;
}

function pageItems() {
  const root = pagerNode();
  if (!root) return [];
  return [...root.querySelectorAll(".arco-pagination-item")].filter(
    (node) =>
      !node.classList.contains("arco-pagination-item-previous") &&
      !node.classList.contains("arco-pagination-item-next") &&
      !node.classList.contains("arco-pagination-item-ellipsis"),
  );
}

function syncPagerA11y() {
  const root = pagerNode();
  if (!root) return;
  root.querySelectorAll(".arco-pagination-item").forEach((node) => {
    const number = Number(node.textContent.trim());
    const previous = node.classList.contains("arco-pagination-item-previous");
    const next = node.classList.contains("arco-pagination-item-next");
    const ellipsis = node.classList.contains("arco-pagination-item-ellipsis");
    const disabled = node.classList.contains("arco-pagination-item-disabled");
    node.setAttribute("role", "button");
    node.tabIndex = disabled ? -1 : 0;
    node.setAttribute("aria-disabled", String(disabled));
    if (previous) node.setAttribute("aria-label", "上一页");
    else if (next) node.setAttribute("aria-label", "下一页");
    else if (ellipsis) node.setAttribute("aria-label", "向前或向后翻页");
    else if (Number.isFinite(number)) {
      node.setAttribute("aria-label", `第 ${number} 页`);
      if (number === page.value) node.setAttribute("aria-current", "page");
      else node.removeAttribute("aria-current");
    }
  });
}

function focusPage(target) {
  const match = pageItems().find((node) => Number(node.textContent.trim()) === target);
  match?.focus();
}

function setPage(next, moveFocus = false) {
  page.value = clamp(next, 1, totalPages);
  nextTick(() => {
    syncPagerA11y();
    if (moveFocus) focusPage(page.value);
  });
}

function handleKeydown(event) {
  const item = event.target.closest?.(".arco-pagination-item");
  if (!item) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    item.click();
    return;
  }
  let target = null;
  if (event.key === "ArrowLeft") target = page.value - 1;
  else if (event.key === "ArrowRight") target = page.value + 1;
  else if (event.key === "Home") target = 1;
  else if (event.key === "End") target = totalPages;
  if (target === null) return;
  event.preventDefault();
  setPage(target, true);
}

onMounted(() => nextTick(syncPagerA11y));
watch(page, () => nextTick(syncPagerA11y));
</script>

<template>
  <div class="demo">
    <div class="pagination-wrap">
      <nav class="demo-pager-nav" aria-label="分页示例" @keydown="handleKeydown">
        <a-pagination
          ref="pagerRef"
          v-model:current="page"
          :total="totalItems"
          :page-size="pageSize"
          size="small"
        />
      </nav>
      <p class="demo-note">第 {{ page }} / {{ totalPages }} 页 · 每页 {{ pageSize }} 条 · 共 {{ totalItems }} 条</p>
    </div>
    <div class="demo-foot">
      <div class="demo-actions">
        <a-button type="secondary" size="small" @click="setPage(1)">回到首页</a-button>
        <a-button type="secondary" size="small" @click="setPage(totalPages)">跳到末页</a-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.demo-pager-nav {
  max-width: 100%;
  overflow-x: auto;
  padding: var(--ag-space-4);
}

.demo-pager-nav :deep(.arco-pagination) {
  justify-content: center;
}

.demo-pager-nav :deep(.arco-pagination-list) {
  flex-wrap: wrap;
  justify-content: center;
  row-gap: var(--ag-space-8);
}

.demo-pager-nav :deep(.arco-pagination-item:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}
</style>
