<script setup>
import { computed, reactive } from "vue";

const options = [
  { id: "blur", label: "背景模糊", desc: "让卡片后的极光柔和过渡" },
  { id: "highlight", label: "顶部高光", desc: "沿用当前材质的边缘高光" },
  { id: "shadow", label: "层级柔影", desc: "用低饱和投影表达层级" },
];
const checked = reactive({ blur: true, highlight: true, shadow: false });
const count = computed(() => options.filter((option) => checked[option.id]).length);
const all = computed(() => count.value === options.length);
const some = computed(() => count.value > 0 && !all.value);

function setAll(value) {
  const next = Boolean(value);
  options.forEach((option) => {
    checked[option.id] = next;
  });
}

function setOne(id, value) {
  checked[id] = Boolean(value);
}

function reset() {
  checked.blur = true;
  checked.highlight = true;
  checked.shadow = false;
}
</script>

<template>
  <div class="demo">
    <div class="check-list">
      <a-checkbox
        class="check-row check-row-all"
        :model-value="all"
        :indeterminate="some"
        @change="setAll"
      >
        <span class="check-copy">
          <strong>全部启用</strong>
          <small>部分选中时显示横线状态</small>
        </span>
      </a-checkbox>
      <div class="check-divider" />
      <a-checkbox
        v-for="option in options"
        :key="option.id"
        class="check-row"
        :model-value="checked[option.id]"
        @change="(value) => setOne(option.id, value)"
      >
        <span class="check-copy">
          <strong>{{ option.label }}</strong>
          <small>{{ option.desc }}</small>
        </span>
      </a-checkbox>
    </div>
    <div class="demo-foot">
      <span class="demo-note">已启用 {{ count }} / {{ options.length }} 项</span>
      <a-button type="secondary" size="small" @click="reset">重置</a-button>
    </div>
  </div>
</template>

<style scoped>
.check-list :deep(.arco-checkbox) {
  align-items: flex-start;
  width: 100%;
  margin: 0;
}

.check-list :deep(.arco-checkbox-text) {
  margin-left: var(--ag-space-4);
  white-space: normal;
}

.check-list :deep(.arco-checkbox-icon) {
  margin-top: var(--ag-space-4);
}
</style>
