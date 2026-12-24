<script setup>
import { nextTick, onMounted, ref } from "vue";

const rows = [
  { id: "button", name: "按钮", group: "操作与输入", status: "已验收", vars: 4 },
  { id: "input", name: "输入框", group: "操作与输入", status: "已验收", vars: 4 },
  { id: "dialog", name: "对话框", group: "反馈与浮层", status: "评审中", vars: 4 },
  { id: "table", name: "表格", group: "导航与展示", status: "已验收", vars: 4 },
  { id: "skeleton", name: "骨架屏", group: "反馈与浮层", status: "待补充", vars: 4 },
];

function compareValues(left, right) {
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left).localeCompare(String(right), "zh-CN");
}

function sortable(dataIndex) {
  return {
    sortDirections: ["ascend", "descend"],
    sorter: (left, right, { direction }) => {
      const result = compareValues(left[dataIndex], right[dataIndex]);
      return direction === "descend" ? -result : result;
    },
  };
}

const columns = [
  {
    title: "组件",
    dataIndex: "name",
    slotName: "name",
    sortable: sortable("name"),
    defaultSortOrder: "ascend",
  },
  { title: "分组", dataIndex: "group", sortable: sortable("group") },
  { title: "状态", dataIndex: "status", slotName: "status", sortable: sortable("status") },
  { title: "变量数", dataIndex: "vars", align: "right", width: 76, sortable: sortable("vars") },
];
const sortableColumns = columns.filter((column) => column.sortable);
const rowSelection = { type: "checkbox", showCheckedAll: true };
const pagination = { pageSize: 3, size: "small", showTotal: true };
const selectedKeys = ref(["input"]);
const sortState = ref({ field: "name", direction: "ascend" });
const tableRef = ref(null);
const scrollBoxRef = ref(null);

function tableNode() {
  return tableRef.value?.$el || null;
}

function statusTone(status) {
  if (status === "已验收") return "success";
  if (status === "评审中") return "info";
  return "warning";
}

function syncTableA11y() {
  const root = tableNode();
  if (!root) return;
  const cells = [...root.querySelectorAll(".arco-table-th .arco-table-cell-with-sorter")];
  cells.forEach((cell, index) => {
    const column = sortableColumns[index];
    if (!column) return;
    const title = cell.querySelector(".arco-table-th-title")?.textContent.trim() || column.title;
    const active = sortState.value?.field === column.dataIndex ? sortState.value.direction : "";
    const header = cell.closest("th");
    cell.tabIndex = 0;
    cell.setAttribute("role", "button");
    cell.setAttribute("aria-label", `按${title}排序`);
    if (header) {
      header.setAttribute(
        "aria-sort",
        active === "ascend" ? "ascending" : active === "descend" ? "descending" : "none",
      );
    }
  });
  root.querySelectorAll("tbody .arco-table-tr").forEach((row) => {
    const name = row.querySelector("td:nth-child(2) strong")?.textContent.trim() || "当前行";
    row.querySelectorAll("input[type='checkbox']").forEach((input) => {
      input.setAttribute("aria-label", `选择 ${name}`);
    });
  });
  root
    .querySelectorAll("thead input[type='checkbox']")
    .forEach((input) => input.setAttribute("aria-label", "全选当前页"));
}

function handleTableChange(data, extra) {
  if (extra?.type === "sorter") {
    sortState.value = extra.sorter
      ? { field: extra.sorter.field, direction: extra.sorter.direction }
      : null;
  }
  nextTick(syncTableA11y);
}

function handleTableKeydown(event) {
  if (event.key !== "Enter" && event.key !== " ") return;
  const cell = event.target.closest?.(".arco-table-cell-with-sorter");
  if (!cell) return;
  event.preventDefault();
  cell.click();
}

onMounted(() => nextTick(syncTableA11y));
</script>

<template>
  <div class="demo">
    <div
      ref="scrollBoxRef"
      class="table-scroll demo-arco-table ag-solid"
      @keydown="handleTableKeydown"
    >
      <a-table
        ref="tableRef"
        :columns="columns"
        :data="rows"
        row-key="id"
        size="small"
        :row-selection="rowSelection"
        v-model:selected-keys="selectedKeys"
        :pagination="pagination"
        :scroll="{ x: 460 }"
        @change="handleTableChange"
      >
        <template #name="{ record }">
          <strong>{{ record.name }}</strong>
        </template>
        <template #status="{ record }">
          <a-tag size="large" class="status-tag" :class="`status-${statusTone(record.status)}`">
            {{ record.status }}
          </a-tag>
        </template>
      </a-table>
    </div>
    <div class="demo-foot">
      <span class="demo-note">
        已选 {{ selectedKeys.length }} / {{ rows.length }} 行 · 点击表头或在表头按 Enter 切换升序 / 降序
      </span>
      <a-button
        type="secondary"
        size="small"
        :disabled="selectedKeys.length === 0"
        @click="selectedKeys = []"
      >
        清除选择
      </a-button>
    </div>
  </div>
</template>

<style scoped>
.demo-arco-table {
  width: 100%;
  max-width: 100%;
}

.demo-arco-table :deep(.arco-table-container) {
  border: 0;
  background: var(--ag-panel);
  box-shadow: none;
}

.demo-arco-table :deep(.arco-table-th-title),
.demo-arco-table :deep(.arco-table-td) {
  white-space: nowrap;
}

.demo-arco-table :deep(.arco-table-cell-with-sorter:focus-visible) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
  border-radius: 4px;
}

.demo-arco-table :deep(.arco-table-pagination) {
  justify-content: center;
  margin-top: var(--ag-space-8);
}

.demo-arco-table :deep(.status-tag.arco-tag) {
  border-radius: 999px;
}

.demo-arco-table :deep(.status-tag.status-success.arco-tag) {
  color: var(--ag-success, #08634c);
  background: rgba(8, 99, 76, 0.1);
}

.demo-arco-table :deep(.status-tag.status-info.arco-tag) {
  color: var(--ag-info, #254aa9);
  background: rgba(37, 74, 169, 0.1);
}

.demo-arco-table :deep(.status-tag.status-warning.arco-tag) {
  color: var(--ag-warning, #864400);
  background: rgba(134, 68, 0, 0.1);
}
</style>
