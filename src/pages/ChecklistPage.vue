<script setup>
import { computed, ref, watch } from "vue";
import { Check, CheckCircle2, ClipboardCheck, Info, RotateCcw, Sparkles } from "lucide-vue-next";
import { guide } from "../system.js";
import { notify } from "../shared/ui.js";
import PageHead from "../shared/PageHead.vue";
import SectionHead from "../shared/SectionHead.vue";

const CHECK_STORAGE_KEY = "aurora-glass-checklist-v1";
const items = Array.isArray(guide.checklist) ? guide.checklist : [];

function loadChecked() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CHECK_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return [...new Set(
      parsed.filter((index) => Number.isInteger(index) && index >= 0 && index < items.length),
    )].sort((a, b) => a - b);
  } catch {
    return [];
  }
}

const checked = ref(loadChecked());

watch(
  checked,
  (value) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(value));
    } catch {
      void 0;
    }
  },
  { deep: true, immediate: true },
);

const filter = ref("all");
const filterOptions = [
  { label: "全部条目", value: "all" },
  { label: "未完成", value: "todo" },
  { label: "已完成", value: "done" },
];

const doneCount = computed(() => checked.value.length);
const pct = computed(() => (items.length ? Math.round((doneCount.value / items.length) * 100) : 0));
const ratio = computed(() => (items.length ? doneCount.value / items.length : 0));
const allDone = computed(() => items.length > 0 && doneCount.value === items.length);

const groupDefinitions = [
  { id: "purpose", title: "用途与状态", hint: "场景、用途、状态与对比度", start: 0, end: 4 },
  { id: "interaction", title: "操作与适配", hint: "键盘、触控与响应式", start: 4, end: 7 },
  { id: "resilience", title: "恢复与降级", hint: "错误恢复、降级与读屏", start: 7, end: 9 },
  { id: "reading", title: "阅读体验", hint: "文字层级、换行与玻璃背景", start: 9, end: 11 },
];

function isChecked(index) {
  return checked.value.includes(index);
}

const checklistGroups = computed(() =>
  groupDefinitions
    .map((group) => {
      const entries = items
        .slice(group.start, group.end)
        .map((text, offset) => ({ index: group.start + offset, text }));
      const total = entries.length;
      const done = entries.filter((entry) => isChecked(entry.index)).length;
      const visible = entries.filter((entry) => {
        if (filter.value === "todo") return !isChecked(entry.index);
        if (filter.value === "done") return isChecked(entry.index);
        return true;
      });
      return { ...group, entries: visible, total, done };
    })
    .filter((group) => group.total > 0 && group.entries.length > 0),
);

const visibleCount = computed(() => checklistGroups.value.reduce((sum, group) => sum + group.entries.length, 0));

function toggle(index, value) {
  const next = new Set(checked.value);
  if (value) next.add(index);
  else next.delete(index);
  checked.value = Array.from(next).sort((a, b) => a - b);
}

function checkAll() {
  checked.value = items.map((_, index) => index);
  notify("已勾选全部验收项", "success");
}

function resetAll() {
  checked.value = [];
  notify("已重置验收进度", "info");
}

function pad(index) {
  return String(index).padStart(2, "0");
}
</script>

<template>
  <div class="page-stack checklist-page">
    <PageHead
      title="验收清单"
      :badge="`${doneCount}/${items.length} 已检查`"
      description="交付前逐项核对：场景、状态、对比度、键盘焦点、触控目标、响应式、错误恢复与降级。勾选进度仅保存在当前浏览器。"
    >
      <template #eyebrow><Sparkles :size="13" /> AI RESOURCES · 验收清单</template>
      <template #actions>
        <div class="head-inline-actions">
          <a-button class="checklist-head-btn" size="medium" @click="checkAll">
            <template #icon><Check :size="15" /></template>
            全部勾选
          </a-button>
          <a-button class="checklist-head-btn" size="medium" @click="resetAll">
            <template #icon><RotateCcw :size="15" /></template>
            重置
          </a-button>
        </div>
      </template>
    </PageHead>

    <a-card class="g-card checklist-summary" :bordered="false">
      <div class="checklist-summary-top">
        <div>
          <span class="sample-kicker"><ClipboardCheck :size="15" /> 验收进度</span>
          <strong>{{ doneCount }} <em>/ {{ items.length }}</em></strong>
        </div>
        <a-tag
          class="checklist-status"
          size="large"
          :class="{ 'is-done': allDone }"
          :color="allDone ? 'green' : 'arcoblue'"
          :bordered="false"
        >
          {{ allDone ? "全部通过" : `${pct}%` }}
        </a-tag>
      </div>
      <a-progress
        class="checklist-progress"
        :percent="ratio"
        :show-text="false"
        :stroke-width="10"
        :color="allDone ? 'var(--ag-success)' : 'var(--ag-action-blue)'"
        track-color="rgba(214, 231, 253, 0.78)"
        aria-label="验收完成度"
      />
      <p>{{ allDone ? "所有验收项已通过，可前往下载页导出 AI 资源包。" : "勾选已完成检查的项目，进度会自动保存在本机浏览器。" }}</p>
    </a-card>

    <section aria-label="验收条目">
      <SectionHead title="逐项核对" :hint="`${visibleCount}/${items.length} 项显示`">
        <template #action>
          <a-select
            v-model="filter"
            class="checklist-filter"
            :options="filterOptions"
            size="small"
            aria-label="筛选验收条目"
          />
        </template>
      </SectionHead>

      <div v-if="checklistGroups.length" class="checklist-groups">
        <section
          v-for="group in checklistGroups"
          :key="group.id"
          class="checklist-group"
          :aria-labelledby="`checklist-group-${group.id}`"
        >
          <div class="checklist-group-head">
            <div>
              <h3 :id="`checklist-group-${group.id}`">{{ group.title }}</h3>
              <span>{{ group.hint }}</span>
            </div>
            <a-tag size="small" :bordered="false">{{ group.done }}/{{ group.total }}</a-tag>
          </div>
          <div class="checklist-list">
            <a-checkbox
              v-for="entry in group.entries"
              :key="entry.index"
              class="checklist-item g-card"
              :class="{ 'is-checked': isChecked(entry.index) }"
              :model-value="isChecked(entry.index)"
              @change="(value) => toggle(entry.index, value)"
            >
              <template #checkbox="slotProps">
                <span class="checklist-box" aria-hidden="true">
                  <Check v-if="slotProps.checked" :size="15" :stroke-width="2.6" />
                </span>
              </template>
              <span class="checklist-index">{{ pad(entry.index + 1) }}</span>
              <span class="checklist-text">{{ entry.text }}</span>
            </a-checkbox>
          </div>
        </section>
      </div>

      <div v-else class="checklist-empty">
        <a-alert type="info" show-icon>当前筛选没有可显示的条目，切换为全部条目继续核对。</a-alert>
        <a-button size="small" @click="filter = 'all'">查看全部条目</a-button>
      </div>
    </section>

    <a-alert class="checklist-note" :type="allDone ? 'success' : 'info'" show-icon>
      <template #icon>
        <CheckCircle2 v-if="allDone" :size="16" />
        <Info v-else :size="16" />
      </template>
      {{ allDone ? "清单已全部勾选：建议再实测 1440、768 与 390px，并记录未覆盖项。" : "提醒：编译或构建通过不能替代业务验收；请在真实页面核对关键操作与响应式表现。" }}
    </a-alert>
  </div>
</template>

<style scoped>
:deep(.arco-card.g-card > .arco-card-body) {
  padding: 0;
}

.head-inline-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
}

:deep(.checklist-summary > .arco-card-body) {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  padding: 0;
}

:deep(.checklist-status) {
  flex: none;
  font-weight: 600;
}

:deep(.checklist-status.is-done) {
  color: var(--ag-success, #08634c);
  background: rgba(221, 246, 236, 0.88);
  border-color: rgba(8, 99, 76, 0.16);
}

:deep(.checklist-progress) {
  width: 100%;
}

:deep(.checklist-filter) {
  width: 132px;
}

.checklist-groups {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-16);
}

.checklist-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  margin: 0 var(--ag-space-4) var(--ag-space-8);
}

.checklist-group-head > div {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--ag-space-4) var(--ag-space-8);
  min-width: 0;
}

.checklist-group-head h3 {
  margin: 0;
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-subheading);
  font-weight: var(--ag-weight-subheading, 500);
  line-height: 1.5;
}

.checklist-group-head > div > span {
  color: var(--ag-text-muted, #52607a);
  font-size: var(--ag-size-body);
}

:deep(.checklist-item) {
  display: flex;
  align-items: flex-start;
  gap: var(--ag-space-8);
  width: 100%;
  color: inherit;
  line-height: inherit;
}

:deep(.checklist-item .arco-checkbox-label) {
  display: flex;
  flex: 1;
  align-items: flex-start;
  gap: var(--ag-space-8);
  min-width: 0;
  color: inherit;
  font: inherit;
  line-height: inherit;
}

.checklist-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ag-space-8);
}

:deep(.checklist-note.arco-alert) {
  margin-top: var(--ag-space-8);
  align-items: flex-start;
  border-radius: 14px;
  border-color: rgba(255, 255, 255, 0.86);
  background: rgba(255, 255, 255, 0.5);
  color: var(--ag-text-secondary, #4b5873);
}

:deep(.checklist-note .arco-alert-content) {
  color: inherit;
}

:deep(.checklist-note .arco-alert-icon) {
  margin-top: var(--ag-space-4);
  color: var(--ag-action-blue, #3856cc);
}

:deep(.checklist-note.arco-alert-success) {
  background: rgba(222, 247, 237, 0.72);
  border-color: rgba(8, 99, 76, 0.14);
  color: var(--ag-success, #08634c);
}

:deep(.checklist-note.arco-alert-success .arco-alert-icon) {
  color: var(--ag-success, #08634c);
}

@media (max-width: 767px) {
  .head-inline-actions {
    width: 100%;
  }

  :deep(.checklist-filter) {
    width: 122px;
  }
}
</style>
