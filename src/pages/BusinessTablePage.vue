<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, toRefs, watch, watchPostEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Table2,
  Trash2,
  X,
} from "lucide-vue-next";
import PageHead from "../shared/PageHead.vue";
import { notify } from "../shared/ui.js";

const TASK_STATUS = ["全部", "进行中", "待审核", "已完成", "已暂停"];
const PAGE_SIZE_VALUES = [5, 10, 20];
const PAGE_SIZE_OPTIONS = PAGE_SIZE_VALUES.map((value) => ({ label: String(value), value }));

const INITIAL_TASKS = [
  { id: "AG-1046", name: "G1 工作区外壳", type: "材质", owner: "林晓", status: "进行中", progress: 64, updated: "2026-12-21 09:42" },
  { id: "AG-1045", name: "G2 内容面板变量", type: "变量", owner: "陈默", status: "已完成", progress: 100, updated: "2026-12-21 09:15" },
  { id: "AG-1044", name: "AI 工作台提示词区", type: "模板", owner: "苏禾", status: "待审核", progress: 82, updated: "2026-12-20 18:30" },
  { id: "AG-1043", name: "结果卡片状态规范", type: "组件", owner: "林晓", status: "已完成", progress: 100, updated: "2026-12-20 16:08" },
  { id: "AG-1042", name: "业务表格筛选栏", type: "组件", owner: "周言", status: "进行中", progress: 48, updated: "2026-12-20 14:22" },
  { id: "AG-1041", name: "品牌首屏主视觉", type: "模板", owner: "苏禾", status: "已暂停", progress: 36, updated: "2026-12-19 17:50" },
  { id: "AG-1040", name: "焦点环对比度复核", type: "验收", owner: "陈默", status: "待审核", progress: 76, updated: "2026-12-19 15:10" },
  { id: "AG-1039", name: "骨架屏动效节奏", type: "动效", owner: "周言", status: "已完成", progress: 100, updated: "2026-12-19 11:05" },
  { id: "AG-1038", name: "移动端抽屉导航", type: "布局", owner: "林晓", status: "进行中", progress: 58, updated: "2026-12-18 19:40" },
];

const route = useRoute();
const router = useRouter();

const tasks = ref(INITIAL_TASKS.map((task) => ({ ...task })));
const filters = reactive({ keyword: "", updatedDate: "" });
const { keyword, updatedDate } = toRefs(filters);
const status = ref("全部");
const sort = ref({ key: "updated", dir: "desc" });
const selected = ref([]);
const page = ref(1);
const pageSize = ref(5);
const deleteVisible = ref(false);
const deleteTarget = ref(null);
const deleteTrigger = ref(null);
const deleteCancelRef = ref(null);
const panelRef = ref(null);
const searchInputRef = ref(null);
let focusFrame = 0;

const rowSelection = { type: "checkbox", showCheckedAll: true, width: 44 };
const viewportWidth = ref(window.innerWidth);

const counts = computed(() => {
  const map = { 全部: tasks.value.length };
  for (const item of TASK_STATUS.slice(1)) {
    map[item] = tasks.value.filter((task) => task.status === item).length;
  }
  return map;
});

const stats = computed(() => {
  const doing = tasks.value.filter((task) => task.status === "进行中").length;
  const review = tasks.value.filter((task) => task.status === "待审核").length;
  const avg = tasks.value.length
    ? Math.round(tasks.value.reduce((sum, task) => sum + task.progress, 0) / tasks.value.length)
    : 0;
  return { doing, review, avg };
});

const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase();
  return tasks.value.filter((task) => {
    const matchStatus = status.value === "全部" || task.status === status.value;
    const fields = [task.id, task.name, task.owner, task.type];
    const matchKeyword = !query || fields.some((field) => String(field).toLowerCase().includes(query));
    const matchDate = !updatedDate.value || task.updated.startsWith(updatedDate.value);
    return matchStatus && matchKeyword && matchDate;
  });
});

const sorted = computed(() => {
  const list = [...filtered.value];
  const { key, dir } = sort.value;
  list.sort((first, second) => {
    let diff = 0;
    if (key === "progress") diff = first.progress - second.progress;
    else if (key === "updated") diff = first.updated.localeCompare(second.updated);
    else diff = first.name.localeCompare(second.name, "zh-CN");
    return dir === "asc" ? diff : -diff;
  });
  return list;
});

const totalPages = computed(() => Math.max(1, Math.ceil(sorted.value.length / pageSize.value)));
const safePage = computed(() => Math.min(Math.max(1, page.value), totalPages.value));

const sortOrder = (key) => {
  if (sort.value.key !== key) return "";
  return sort.value.dir === "asc" ? "ascend" : "descend";
};

const sortable = (key) => ({
  sortDirections: ["ascend", "descend"],
  sortOrder: sortOrder(key),
  sorter: true,
});

const columnWidths = computed(() => {
  if (viewportWidth.value >= 1400) {
    return { task: 250, type: 80, owner: 88, status: 108, progress: 180, updated: 168, actions: 200 };
  }
  return {
    task: 164,
    type: 60,
    owner: 76,
    status: 88,
    progress: 136,
    updated: 160,
    actions: viewportWidth.value < 768 ? 112 : 188,
  };
});

const columns = computed(() => {
  const widths = columnWidths.value;
  return [
    { title: "任务", titleSlotName: "taskTitle", dataIndex: "name", slotName: "task", width: widths.task, sortable: sortable("name") },
    { title: "类型", dataIndex: "type", slotName: "type", width: widths.type },
    { title: "负责人", dataIndex: "owner", slotName: "owner", width: widths.owner },
    { title: "状态", dataIndex: "status", slotName: "status", width: widths.status },
    { title: "进度", titleSlotName: "progressTitle", dataIndex: "progress", slotName: "progress", width: widths.progress, sortable: sortable("progress") },
    { title: "更新时间", titleSlotName: "updatedTitle", dataIndex: "updated", slotName: "updated", width: widths.updated, sortable: sortable("updated") },
    { title: "操作", slotName: "actions", width: widths.actions, align: "right", fixed: "right" },
  ];
});

const tableScrollX = computed(() => columns.value.reduce((sum, column) => sum + column.width, rowSelection.width));

const tablePagination = computed(() => ({
  current: safePage.value,
  pageSize: pageSize.value,
  showTotal: false,
  showPageSize: false,
  showJumper: false,
  hideOnSinglePage: false,
}));

function handleSelectionChange(keys) {
  selected.value = [...keys];
}

function handleSorterChange(field) {
  if (!["name", "progress", "updated"].includes(field)) return;
  if (sort.value.key === field) {
    sort.value = { key: field, dir: sort.value.dir === "asc" ? "desc" : "asc" };
  } else {
    sort.value = { key: field, dir: field === "updated" ? "desc" : "asc" };
  }
}

function handlePageChange(nextPage) {
  page.value = nextPage;
}

function handleSearchSubmit() {
  keyword.value = keyword.value.trim();
  page.value = 1;
}

function clearSearch() {
  keyword.value = "";
  nextTick(() => searchInputRef.value?.focus());
}

function completeSelected() {
  if (!selected.value.length) return;
  const count = selected.value.length;
  const ids = new Set(selected.value);
  tasks.value = tasks.value.map((task) =>
    ids.has(task.id) ? { ...task, status: "已完成", progress: 100, updated: "2026-12-21 10:05" } : task,
  );
  notify(`已将 ${count} 条任务标记为已完成`, "success");
  selected.value = [];
}

function completeOne(id) {
  tasks.value = tasks.value.map((task) =>
    task.id === id ? { ...task, status: "已完成", progress: 100, updated: "2026-12-21 10:05" } : task,
  );
  notify(`${id} 已标记为已完成`, "success");
}

function addTask() {
  const nextNumber =
    tasks.value.reduce((max, task) => {
      const serial = Number(String(task.id).split("-")[1]);
      return Number.isFinite(serial) ? Math.max(max, serial) : max;
    }, 0) + 1;
  const newTask = {
    id: `AG-${nextNumber}`,
    name: "新建玻璃组件任务",
    type: "组件",
    owner: "我",
    status: "待审核",
    progress: 20,
    updated: "2026-12-21 10:06",
  };
  tasks.value = [newTask, ...tasks.value];
  status.value = "全部";
  keyword.value = "";
  updatedDate.value = "";
  sort.value = { key: "updated", dir: "desc" };
  page.value = 1;
  notify(`已新建任务 ${newTask.id}`, "success");
}

function clearFilters() {
  keyword.value = "";
  status.value = "全部";
  updatedDate.value = "";
  page.value = 1;
}

function askDelete(record, event) {
  deleteTarget.value = record;
  const target =
    event?.currentTarget instanceof HTMLElement
      ? event.currentTarget
      : event?.target instanceof Element
        ? event.target.closest("button")
        : null;
  deleteTrigger.value = target instanceof HTMLElement ? target : null;
  deleteVisible.value = true;
}

function cancelDelete() {
  deleteVisible.value = false;
}

function confirmDelete() {
  const target = deleteTarget.value;
  if (!target) return;
  tasks.value = tasks.value.filter((task) => task.id !== target.id);
  selected.value = selected.value.filter((id) => id !== target.id);
  deleteVisible.value = false;
  notify(`已删除任务 ${target.id}`, "success");
}

function focusElement(element) {
  const node = element instanceof HTMLElement ? element : element?.$el;
  if (node instanceof HTMLElement) node.focus({ preventScroll: true });
}

function scheduleFocus(callback) {
  window.cancelAnimationFrame(focusFrame);
  focusFrame = window.requestAnimationFrame(() => {
    focusFrame = 0;
    callback();
  });
}

function handleViewportResize() {
  viewportWidth.value = window.innerWidth;
}

window.addEventListener("resize", handleViewportResize);

function validateStatusClass(value) {
  if (value === "已完成") return "is-done";
  if (value === "进行中") return "is-doing";
  if (value === "待审核") return "is-review";
  return "is-paused";
}

function statusColor(value) {
  if (value === "已完成") return "green";
  if (value === "进行中") return "arcoblue";
  if (value === "待审核") return "gold";
  return "gray";
}

function sortAriaLabel(label, key) {
  if (sort.value.key !== key) return `按${label}排序`;
  return `按${label}排序，当前${sort.value.dir === "asc" ? "升序" : "降序"}，点击切换`;
}

function openTableSpec() {
  if (route.path !== "/components/table") router.push("/components/table");
}

watch([keyword, updatedDate, status, pageSize, () => sort.value.key, () => sort.value.dir], () => {
  page.value = 1;
});

watch(totalPages, (total) => {
  if (page.value > total) page.value = total;
});

function syncSelectionA11y() {
  const root = panelRef.value;
  if (!root) return;

  root
    .querySelectorAll(".biz-arco-table thead input[type='checkbox']")
    .forEach((input) => input.setAttribute("aria-label", "全选当前页"));

  root.querySelectorAll(".biz-arco-table tbody .arco-table-tr").forEach((row) => {
    const taskId = row.querySelector(".biz-task-name code")?.textContent.trim();
    const checkbox = row.querySelector("input[type='checkbox']");
    if (taskId && checkbox) checkbox.setAttribute("aria-label", `选择任务 ${taskId}`);
  });
}

watchPostEffect(() => {
  const rows = sorted.value;
  const currentPage = safePage.value;
  const currentPageSize = pageSize.value;
  if (!rows.length || !currentPage || !currentPageSize) return;
  syncSelectionA11y();
});

function handleDeleteOpen() {
  nextTick(() => scheduleFocus(() => focusElement(deleteCancelRef.value)));
}

function handleDeleteClose() {
  const target = deleteTrigger.value;
  deleteTarget.value = null;
  nextTick(() =>
    scheduleFocus(() => {
      if (target?.isConnected) focusElement(target);
      else focusElement(panelRef.value);
    }),
  );
}

onBeforeUnmount(() => {
  window.cancelAnimationFrame(focusFrame);
  window.removeEventListener("resize", handleViewportResize);
});
</script>

<template>
  <div class="page-stack biz-page" data-ag-mode="business">
    <PageHead
      title="业务表格模板"
      badge="business 模式"
      description="面向筛选、审核与批量操作的后台列表：实底内容区保证密集数据可读，玻璃只用于最外层容器与工具栏。支持搜索、状态筛选、排序、勾选与分页。"
    >
      <template #eyebrow>
        <Sparkles :size="13" aria-hidden="true" /> TEMPLATES · 业务表格
      </template>
      <template #actions>
        <a-button type="primary" size="medium" @click="addTask">
          <template #icon><Plus :size="15" aria-hidden="true" /></template>新建任务
        </a-button>
      </template>
    </PageHead>

    <div class="biz-stats">
      <div class="biz-stat g-card">
        <span class="icon-bubble" aria-hidden="true"><Table2 :size="17" /></span>
        <div>
          <small>全部任务</small>
          <strong>{{ tasks.length }}</strong>
        </div>
      </div>
      <div class="biz-stat g-card">
        <span class="icon-bubble icon-bubble-blue" aria-hidden="true"><Loader2 :size="17" /></span>
        <div>
          <small>进行中</small>
          <strong>{{ stats.doing }}</strong>
        </div>
      </div>
      <div class="biz-stat g-card">
        <span class="icon-bubble icon-bubble-warm" aria-hidden="true"><CheckCircle2 :size="17" /></span>
        <div>
          <small>待审核</small>
          <strong>{{ stats.review }}</strong>
        </div>
      </div>
      <div class="biz-stat g-card">
        <span class="icon-bubble icon-bubble-green" aria-hidden="true"><Sparkles :size="17" /></span>
        <div>
          <small>平均进度</small>
          <strong>{{ stats.avg }}%</strong>
        </div>
      </div>
    </div>

    <section ref="panelRef" class="biz-panel g-card ag-solid" aria-label="任务列表" tabindex="-1">
      <div class="biz-toolbar">
        <div class="biz-toolbar-row">
          <div class="biz-title">
            <h2>设计资产任务</h2>
            <span class="pill">共 {{ filtered.length }} 条</span>
          </div>
          <a-form :model="filters" layout="inline" class="biz-tools" @submit="handleSearchSubmit">
            <a-form-item field="keyword" :no-style="true">
              <a-input
                ref="searchInputRef"
                v-model="keyword"
                size="medium"
                class="biz-search"
                placeholder="搜索编号、任务、负责人"
                :input-attrs="{ 'aria-label': '搜索任务', autocomplete: 'off', spellcheck: 'false' }"
                @press-enter="handleSearchSubmit"
              >
                <template #prefix><Search :size="15" aria-hidden="true" /></template>
                <template v-if="keyword" #suffix>
                  <a-button
                    type="text"
                    size="mini"
                    shape="circle"
                    class="biz-clear-btn"
                    aria-label="清空搜索"
                    @click="clearSearch"
                  >
                    <X :size="14" aria-hidden="true" />
                  </a-button>
                </template>
              </a-input>
            </a-form-item>
            <a-form-item field="updatedDate" :no-style="true">
              <div class="biz-date-item">
                <a-date-picker
                  v-model="updatedDate"
                  size="medium"
                  class="biz-date-picker"
                  value-format="YYYY-MM-DD"
                  allow-clear
                  placeholder="更新日期"
                  :input-props="{ 'aria-label': '按更新日期筛选' }"
                />
              </div>
            </a-form-item>
            <a-button size="medium" :disabled="selected.length === 0" @click="completeSelected">
              <template #icon><Check :size="14" aria-hidden="true" /></template>
              批量完成{{ selected.length > 0 ? `（${selected.length}）` : "" }}
            </a-button>
          </a-form>
        </div>
        <a-radio-group v-model="status" type="button" size="medium" class="biz-status-tabs" aria-label="按状态筛选">
          <a-radio v-for="item in TASK_STATUS" :key="item" :value="item">
            {{ item }} <span class="biz-status-count">{{ counts[item] ?? 0 }}</span>
          </a-radio>
        </a-radio-group>
      </div>

      <div v-if="sorted.length === 0" class="biz-empty" role="status">
        <span class="icon-bubble" aria-hidden="true"><Search :size="19" /></span>
        <strong>没有匹配条件的任务</strong>
        <p>尝试调整关键词或状态筛选，或清除全部筛选条件。</p>
        <a-button size="small" @click="clearFilters">清除筛选条件</a-button>
      </div>

      <div v-else class="biz-table-scroll">
        <a-table
          class="biz-arco-table"
          :columns="columns"
          :data="sorted"
          row-key="id"
          :row-selection="rowSelection"
          :selected-keys="selected"
          :pagination="tablePagination"
          size="medium"
          :scroll="{ x: tableScrollX }"
          @selection-change="handleSelectionChange"
          @sorter-change="handleSorterChange"
          @page-change="handlePageChange"
        >
          <template #taskTitle>
            <button type="button" class="biz-sort-btn" :aria-label="sortAriaLabel('任务', 'name')">任务</button>
          </template>
          <template #progressTitle>
            <button type="button" class="biz-sort-btn" :aria-label="sortAriaLabel('进度', 'progress')">进度</button>
          </template>
          <template #updatedTitle>
            <button type="button" class="biz-sort-btn" :aria-label="sortAriaLabel('更新时间', 'updated')">更新时间</button>
          </template>

          <template #task="{ record }">
            <div class="biz-task-name">
              <strong>{{ record.name }}</strong>
              <code>{{ record.id }}</code>
            </div>
          </template>
          <template #type="{ record }">{{ record.type }}</template>
          <template #owner="{ record }">{{ record.owner }}</template>
          <template #status="{ record }">
            <a-tag :color="statusColor(record.status)" :class="['biz-status-tag', validateStatusClass(record.status)]" size="large">
              {{ record.status }}
            </a-tag>
          </template>
          <template #progress="{ record }">
            <a-tooltip :content="`当前进度 ${record.progress}% · 更新于 ${record.updated}`">
              <div class="biz-progress">
                <a-progress
                  class="biz-progress-bar"
                  :percent="record.progress / 100"
                  :show-text="false"
                  :stroke-width="5"
                  size="small"
                />
                <span>{{ record.progress }}%</span>
              </div>
            </a-tooltip>
          </template>
          <template #updated="{ record }">
            <span class="biz-time">{{ record.updated }}</span>
          </template>
          <template #actions="{ record }">
            <div class="biz-row-actions">
              <span v-if="record.status === '已完成'" class="biz-done-mark">
                <Check :size="13" aria-hidden="true" /> 已完成
              </span>
              <a-button
                v-else
                type="text"
                size="small"
                class="biz-row-btn"
                :aria-label="`完成任务 ${record.id}`"
                @click="completeOne(record.id)"
              >
                <template #icon><Check :size="13" aria-hidden="true" /></template>完成
              </a-button>
              <a-tooltip content="删除任务">
                <a-button
                  type="text"
                  size="small"
                  status="danger"
                  class="biz-row-btn biz-delete-btn"
                  :aria-label="`删除任务 ${record.id}`"
                  @click="askDelete(record, $event)"
                >
                  <template #icon><Trash2 :size="13" aria-hidden="true" /></template>删除
                </a-button>
              </a-tooltip>
            </div>
          </template>

          <template #pagination-left>
            <div class="biz-footer biz-pagination-info">
              <span class="demo-note">
                第 {{ safePage }} / {{ totalPages }} 页 · 每页 {{ pageSize }} 条 · 共 {{ sorted.length }} 条
                <template v-if="selected.length > 0"> · 已跨页勾选 {{ selected.length }} 条</template>
              </span>
              <span class="biz-page-size">
                <span>每页</span>
                <a-select
                  v-model="pageSize"
                  size="small"
                  class="biz-page-select"
                  :options="PAGE_SIZE_OPTIONS"
                  aria-label="每页显示条数"
                />
                <span>条</span>
              </span>
            </div>
          </template>
        </a-table>
      </div>

      <div v-if="sorted.length === 0" class="biz-footer">
        <span class="demo-note">
          第 1 / 1 页 · 每页 {{ pageSize }} 条 · 共 0 条
          <template v-if="selected.length > 0"> · 已跨页勾选 {{ selected.length }} 条</template>
        </span>
        <span class="biz-page-size">
          <span>每页</span>
          <a-select v-model="pageSize" size="small" class="biz-page-select" :options="PAGE_SIZE_OPTIONS" aria-label="每页显示条数" />
          <span>条</span>
        </span>
      </div>
    </section>

    <div class="note-strip biz-note-strip">
      <Sparkles :size="15" aria-hidden="true" />
      <span>业务模式约定：容器标记 data-ag-mode="business"，内容区使用实底，行高不低于 40px，筛选条件变化后自动回到第一页。</span>
      <a-button type="text" size="small" class="biz-spec-link" @click="openTableSpec">
        查看表格组件 <ArrowUpRight :size="13" aria-hidden="true" />
      </a-button>
    </div>

    <a-modal
      v-model:visible="deleteVisible"
      title="确认删除任务"
      width="min(430px, calc(100vw - 32px))"
      :mask-closable="false"
      :esc-to-close="true"
      modal-class="biz-delete-modal"
      @open="handleDeleteOpen"
      @close="handleDeleteClose"
    >
      <div class="biz-delete-copy">
        <p>
          确认删除 <strong>{{ deleteTarget?.name }}</strong>
          <code>{{ deleteTarget?.id }}</code>？
        </p>
        <p>删除后无法恢复，任务统计、勾选状态与分页会同步更新。</p>
      </div>
      <template #footer>
        <a-button ref="deleteCancelRef" data-autofocus class="biz-modal-cancel" @click="cancelDelete">取消</a-button>
        <a-button type="primary" status="danger" class="biz-modal-confirm" @click="confirmDelete">确认删除</a-button>
      </template>
    </a-modal>
  </div>
</template>

<style scoped>
.biz-page {
  min-width: 0;
}

.biz-panel {
  min-width: 0;
}

.biz-tools.arco-form {
  width: auto;
  flex-direction: row;
  align-items: center;
}

.biz-panel:focus {
  outline: none;
}

.biz-tools :deep(.arco-form-item) {
  margin: 0;
}

.biz-date-item {
  width: 130px;
  margin: 0;
}

.biz-date-picker {
  width: 100%;
}

.biz-search.arco-input-wrapper {
  width: 250px;
}

.biz-clear-btn.arco-btn {
  background: transparent;
  box-shadow: none;
  color: var(--ag-text-muted, #52607a);
}

.biz-clear-btn.arco-btn:hover {
  background: rgba(56, 86, 204, 0.08);
  box-shadow: none;
  color: var(--ag-action-blue, #3856cc);
}

.biz-status-tabs.arco-radio-group-button {
  display: flex;
  flex-wrap: wrap;
  width: fit-content;
}

.biz-status-tabs :deep(.arco-radio-button-content) {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-4);
  white-space: nowrap;
}

.biz-status-tabs :deep(.arco-radio-button:has(input:focus-visible)) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}

.biz-status-count {
  min-width: 20px;
  height: 20px;
  padding: 0 var(--ag-space-4);
  border-radius: 999px;
  background: rgba(115, 127, 154, 0.12);
  color: var(--ag-text-muted, #52607a);
  font-size: var(--ag-size-small);
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}

.biz-status-tabs :deep(.arco-radio-button.arco-radio-checked) .biz-status-count {
  background: rgba(56, 86, 204, 0.12);
  color: inherit;
}

html[data-theme="aurora"] .biz-status-tabs :deep(.arco-radio-button.arco-radio-checked) .biz-status-count {
  background: rgba(20, 35, 63, 0.2);
}

.biz-table-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
}

.biz-arco-table {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.biz-arco-table :deep(.arco-table-container) {
  width: 100%;
  overflow: hidden;
  border: 0;
  border-radius: 0;
  background: var(--ag-panel);
  box-shadow: none;
}

.biz-arco-table :deep(.arco-table-header) {
  border-radius: 0;
}

.biz-arco-table :deep(.arco-table-th) {
  box-shadow: inset 0 -1px 0 var(--ag-border-soft);
  background: var(--ag-panel);
  color: var(--ag-text-secondary, #4b5873);
  white-space: nowrap;
}

.biz-arco-table :deep(.arco-table-td) {
  border-bottom-color: var(--ag-border-soft);
  background: var(--ag-panel);
  color: var(--ag-text-body);
  white-space: nowrap;
}

.biz-arco-table :deep(.arco-table-tr:hover .arco-table-td) {
  background: var(--ag-bg-hover);
}

.biz-arco-table :deep(.arco-table-tr-checked .arco-table-td) {
  background: color-mix(in srgb, var(--ag-action-blue) 10%, var(--ag-panel));
}

.biz-arco-table :deep(.arco-checkbox:has(input:focus-visible)) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}

.biz-sort-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-4);
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  cursor: pointer;
}

.biz-sort-btn:focus-visible {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
  border-radius: 4px;
}

.biz-status-tag.is-done {
  border-color: rgba(8, 99, 76, 0.18);
  background: rgba(222, 246, 236, 0.86);
  color: var(--ag-success, #08634c);
}

.biz-status-tag.is-doing {
  border-color: rgba(56, 86, 204, 0.2);
  background: rgba(232, 237, 255, 0.88);
  color: var(--ag-action-blue, #3856cc);
}

.biz-status-tag.is-review {
  border-color: rgba(134, 68, 0, 0.18);
  background: rgba(255, 242, 221, 0.9);
  color: var(--ag-warning, #864400);
}

.biz-status-tag.is-paused {
  border-color: rgba(115, 127, 154, 0.18);
  background: rgba(229, 234, 248, 0.82);
  color: var(--ag-text-muted, #52607a);
}

.biz-progress-bar {
  flex: 1;
  min-width: 52px;
  margin: 0;
}

.biz-progress-bar :deep(.arco-progress-line-wrapper) {
  margin: 0;
}

.biz-row-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--ag-space-8);
}

.biz-row-btn {
  white-space: nowrap;
}

.biz-delete-btn.arco-btn {
  color: var(--ag-danger, #ac2247);
}

.biz-pagination-info {
  flex: 1 1 auto;
  justify-content: flex-start;
  gap: var(--ag-space-8);
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
}

.biz-page-size {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-4);
  color: var(--ag-text-muted, #52607a);
  font-size: var(--ag-size-body);
  white-space: nowrap;
}

.biz-page-select {
  width: 76px;
}

.biz-arco-table :deep(.arco-table-pagination) {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  justify-content: space-between;
  width: 100%;
  margin: 0;
  padding: var(--ag-space-8) var(--ag-space-16);
  border-top: 1px solid rgba(115, 127, 154, 0.14);
  background: var(--ag-panel);
}

.biz-pagination-info .demo-note {
  font-size: var(--ag-size-body);
}

.biz-arco-table :deep(.arco-table-pagination > .arco-pagination) {
  margin-left: auto;
}

.biz-note-strip {
  flex-wrap: wrap;
}

.biz-note-strip > span {
  flex: 1 1 240px;
}

.biz-spec-link {
  flex: none;
  gap: var(--ag-space-4);
}

.biz-delete-copy p {
  margin: 0 0 var(--ag-space-8);
  line-height: 1.5715;
}

.biz-delete-copy p:last-child {
  margin-bottom: 0;
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
}

.biz-delete-copy strong {
  color: var(--ag-text-primary, #14233f);
}

.biz-delete-copy code {
  margin-left: var(--ag-space-4);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

@media (max-width: 1399px) {
  .biz-arco-table :deep(.arco-table-th:not(.arco-table-operation) .arco-table-cell),
  .biz-arco-table :deep(.arco-table-td:not(.arco-table-operation) .arco-table-cell) {
    padding-inline: var(--ag-space-8);
  }
}

@media (max-width: 767px) {
  .biz-row-actions {
    flex-wrap: wrap;
  }

  .biz-tools.arco-form {
    width: 100%;
    min-width: 0;
  }

  .biz-search,
  .biz-search.arco-input-wrapper {
    width: 100%;
    min-width: 0;
  }

  .biz-date-item {
    width: 100%;
  }

  .biz-pagination-info {
    width: 100%;
  }

  .biz-arco-table :deep(.arco-table-pagination) {
    padding: var(--ag-space-8) var(--ag-space-8);
  }

  .biz-arco-table :deep(.arco-table-pagination > .arco-pagination) {
    margin-left: 0;
  }
}
</style>
