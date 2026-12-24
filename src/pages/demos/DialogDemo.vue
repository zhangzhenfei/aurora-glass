<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { Check, Sparkles, X } from "lucide-vue-next";
import { notify } from "../../shared/ui.js";

const open = ref(false);
const name = ref("极光玻璃 · 方案 A");
const error = ref("");
const busy = ref(false);
const last = ref("尚未保存");
const inputRef = ref(null);
let timer = null;

const inputAttrs = computed(() => ({
  id: "demo-dialog-name",
  type: "text",
  autocomplete: "off",
  "aria-invalid": Boolean(error.value),
  "aria-describedby": "demo-dialog-error",
}));

function clearTimer() {
  if (timer !== null) {
    window.clearTimeout(timer);
    timer = null;
  }
}

function openDialog() {
  error.value = "";
  open.value = true;
}

function canCancel() {
  return !busy.value;
}

function closeDialog() {
  if (busy.value) return;
  clearTimer();
  open.value = false;
}

function restoreFocus() {
  nextTick(() => {
    document.querySelector("[data-demo-dialog-trigger]")?.focus();
  });
}

function prepareDialog() {
  nextTick(() => {
    const panel = document.querySelector(".demo-dialog");
    if (!panel) return;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "demo-dialog-title");
    panel.setAttribute("aria-describedby", "demo-dialog-desc");
    panel.querySelector("[data-demo-cancel]")?.focus();
  });
}

function handleNameInput(value) {
  name.value = typeof value === "string" ? value : String(value ?? "");
  if (error.value) error.value = "";
}

async function confirm() {
  if (busy.value) return;
  const presetName = name.value.trim();
  if (!presetName) {
    error.value = "请输入方案名称后再保存";
    await nextTick();
    inputRef.value?.focus();
    return;
  }
  error.value = "";
  busy.value = true;
  clearTimer();
  timer = window.setTimeout(() => {
    timer = null;
    busy.value = false;
    open.value = false;
    last.value = `已保存「${presetName}」`;
    notify(`已保存「${presetName}」`, "success");
  }, 800);
}

function handleGlobalKeydown(event) {
  if (!open.value || event.key !== "Tab") return;
  const panel = document.querySelector(".demo-dialog");
  if (!panel) return;
  const focusable = [...panel.querySelectorAll(
    'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
  )].filter((node) => !node.disabled && node.getClientRects().length > 0);
  if (!focusable.length) return;
  const first = focusable[0];
  const lastNode = focusable[focusable.length - 1];
  if (!panel.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    lastNode.focus();
  } else if (!event.shiftKey && document.activeElement === lastNode) {
    event.preventDefault();
    first.focus();
  }
}

watch(open, (visible) => {
  if (visible) prepareDialog();
});

onMounted(() => document.addEventListener("keydown", handleGlobalKeydown));
onBeforeUnmount(() => {
  clearTimer();
  document.removeEventListener("keydown", handleGlobalKeydown);
});
</script>

<template>
  <div class="demo">
    <div class="demo-stage demo-stage-wrap">
      <a-button
        type="primary"
        size="medium"
        data-demo-dialog-trigger
        @click="openDialog"
      >
        保存为材质预设
      </a-button>
      <span class="demo-note">{{ last }}</span>
    </div>
    <div class="demo-foot">
      <span class="demo-note">Esc 取消 · Tab 在弹窗内循环 · 关闭后焦点回到触发按钮</span>
    </div>

    <a-modal
      v-model:visible="open"
      :width="'min(430px, calc(100vw - 32px))'"
      :footer="false"
      :closable="false"
      :mask-closable="!busy"
      :esc-to-close="!busy"
      :on-before-cancel="canCancel"
      :unmount-on-close="true"
      modal-class="demo-dialog"
      @cancel="closeDialog"
      @close="restoreFocus"
    >
      <template #title>
        <div class="modal-head">
          <div class="modal-icon">
            <Sparkles :size="18" aria-hidden="true" />
          </div>
          <div>
            <h3 id="demo-dialog-title">保存材质预设</h3>
            <p id="demo-dialog-desc">预设仅保存在当前演示中，不会覆盖标准 G1–G4 变量。</p>
          </div>
          <a-button
            type="text"
            shape="circle"
            size="mini"
            class="modal-close-btn"
            aria-label="关闭对话框"
            :disabled="busy"
            @click="closeDialog"
          >
            <template #icon><X :size="16" /></template>
          </a-button>
        </div>
      </template>

      <div class="field-block">
        <label class="field-label" for="demo-dialog-name">预设名称</label>
        <a-input
          ref="inputRef"
          v-model="name"
          class="demo-dialog-input"
          size="large"
          :disabled="busy"
          :error="Boolean(error)"
          :input-attrs="inputAttrs"
          placeholder="请输入预设名称"
          @input="handleNameInput"
        />
        <p
          id="demo-dialog-error"
          class="field-help"
          :class="{ 'is-error': Boolean(error) }"
          :role="error ? 'alert' : undefined"
        >
          {{ error || "使用清晰名称，便于在演示列表中区分。" }}
        </p>
      </div>
      <div class="modal-actions">
        <a-button
          type="secondary"
          size="medium"
          data-demo-cancel
          :disabled="busy"
          @click="closeDialog"
        >
          取消
        </a-button>
        <a-button
          type="primary"
          size="medium"
          :disabled="busy"
          :loading="busy"
          :aria-busy="busy"
          @click="confirm"
        >
          <template v-if="!busy" #icon><Check :size="15" /></template>
          {{ busy ? "正在保存…" : "确认保存" }}
        </a-button>
      </div>
    </a-modal>
  </div>
</template>

<style scoped>
.demo-dialog-input {
  width: 100%;
}

.modal-head .modal-close-btn.arco-btn {
  margin-left: auto;
  color: var(--ag-text-muted, #52607a);
}

.modal-head .modal-close-btn.arco-btn:hover {
  background: rgba(20, 35, 63, 0.07);
  color: var(--ag-text-primary, #14233f);
}

:global(.arco-modal.demo-dialog) {
  padding: var(--ag-space-16) var(--ag-space-16) var(--ag-space-16);
}

:global(.demo-dialog .arco-modal-header) {
  min-height: 0;
  margin-bottom: var(--ag-space-16);
  padding: 0;
  border-bottom: 0;
}

:global(.demo-dialog .arco-modal-title) {
  width: 100%;
  margin: 0;
  font-size: inherit;
  line-height: 1.4;
  text-align: left;
}

:global(.demo-dialog .arco-modal-body) {
  padding: 0;
}

:global(.demo-dialog .modal-actions) {
  margin-top: var(--ag-space-16);
}
</style>
