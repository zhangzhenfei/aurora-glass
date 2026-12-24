<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { Sparkles } from "lucide-vue-next";
import { notify } from "../../shared/ui.js";
import DemoSeg from "./DemoSeg.vue";

const variant = ref("primary");
const size = ref("medium");
const loading = ref(false);
const disabled = ref(false);
const count = ref(0);
const showExample = ref(false);
const deleteOpen = ref(false);
let timer = null;

const variantOptions = [
  ["primary", "主按钮"],
  ["soft", "次按钮"],
  ["ghost", "幽灵"],
  ["danger", "危险"],
];

const sizeOptions = [
  ["small", "小"],
  ["medium", "中"],
  ["large", "大"],
];

const buttonType = computed(() => {
  if (variant.value === "soft") return "secondary";
  if (variant.value === "ghost") return "text";
  return "primary";
});

const buttonStatus = computed(() => (variant.value === "danger" ? "danger" : "normal"));

function run() {
  if (loading.value || disabled.value) return;
  loading.value = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    loading.value = false;
    count.value += 1;
    notify(`已生成第 ${count.value} 份方案`, "success");
  }, 900);
}

function confirmDelete() {
  count.value = 0;
  deleteOpen.value = false;
  notify("演示草稿已清空", "success");
}

onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <div class="demo">
    <div class="demo-controls">
      <DemoSeg v-model="variant" :options="variantOptions" label="按钮变体" />
      <DemoSeg v-model="size" :options="sizeOptions" label="按钮尺寸" />
    </div>
    <div class="demo-stage demo-stage-wrap">
      <a-button
        :type="buttonType"
        :status="buttonStatus"
        :size="size"
        :loading="loading"
        :disabled="disabled"
        :aria-busy="loading"
        @click="run"
      >
        <template #icon>
          <Sparkles :size="16" />
        </template>
        {{ loading ? "正在生成…" : "生成方案" }}
      </a-button>
      <a-button
        type="secondary"
        size="medium"
        :disabled="disabled"
        :aria-expanded="showExample"
        @click="showExample = !showExample"
      >
        {{ showExample ? "收起示例" : "查看示例" }}
      </a-button>
      <a-button
        type="primary"
        status="danger"
        size="medium"
        :disabled="disabled || loading"
        @click="deleteOpen = true"
      >
        删除草稿
      </a-button>
    </div>
    <p v-if="showExample" class="demo-note">
      例如生成周报时，用主按钮生成方案，次按钮预览样例，危险按钮仅用于删除草稿。
    </p>
    <div class="demo-foot">
      <a-checkbox v-model="disabled">禁用状态</a-checkbox>
      <span class="demo-note">已触发 {{ count }} 次 · Enter / Space 可操作</span>
    </div>

    <a-modal
      v-model:visible="deleteOpen"
      title="删除演示草稿？"
      :width="420"
      :footer="false"
      @cancel="deleteOpen = false"
    >
      <p class="confirm-copy">只会清空本次演示的方案计数。</p>
      <div class="modal-actions">
        <a-button type="secondary" size="medium" autofocus @click="deleteOpen = false">取消</a-button>
        <a-button type="primary" status="danger" size="medium" @click="confirmDelete">
          删除草稿
        </a-button>
      </div>
    </a-modal>
  </div>
</template>

<style scoped>
.confirm-copy {
  margin: 0 0 var(--ag-space-16);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

.demo :deep(.arco-btn) {
  white-space: nowrap;
}
</style>
