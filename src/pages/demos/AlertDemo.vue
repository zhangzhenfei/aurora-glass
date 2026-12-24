<script setup>
import { computed, ref } from "vue";
import { X } from "lucide-vue-next";
import DemoSeg from "./DemoSeg.vue";

const config = {
  info: {
    title: "材质参数已同步",
    desc: "右侧调节器会实时更新玻璃预览，不会修改标准变量。",
  },
  success: {
    title: "导出准备完成",
    desc: "AI 资源包已包含全部变量、组件规则与 CSS，可直接下载。",
  },
  warning: {
    title: "当前对比度接近下限",
    desc: "图片背景影响阅读时，请提高面板填充强度或改用实底。",
  },
  danger: {
    title: "生成请求未完成",
    desc: "网络超时，输入内容已保留。请检查连接后重试。",
  },
};
const typeOptions = [
  ["info", "信息"],
  ["success", "成功"],
  ["warning", "警告"],
  ["danger", "错误"],
];
const type = ref("info");
const open = ref(true);
const current = computed(() => config[type.value]);
const alertType = computed(() => (type.value === "danger" ? "error" : type.value));

function changeType(next) {
  type.value = next;
  open.value = true;
}
</script>

<template>
  <div class="demo">
    <div class="demo-controls">
      <DemoSeg
        :model-value="type"
        :options="typeOptions"
        label="提示条类型"
        @update:model-value="changeType"
      />
    </div>
    <a-alert
      v-if="open"
      class="demo-alert"
      :type="alertType"
      :title="current.title"
      show-icon
      :closable="false"
    >
      {{ current.desc }}
      <template #action>
        <a-button
          type="text"
          shape="circle"
          size="mini"
          class="alert-close-btn"
          aria-label="关闭提示条"
          @click="open = false"
        >
          <template #icon><X :size="15" /></template>
        </a-button>
      </template>
    </a-alert>
    <div v-else class="demo-empty">
      <span>提示条已关闭</span>
      <a-button type="primary" size="small" @click="open = true">重新显示</a-button>
    </div>
  </div>
</template>

<style scoped>
.demo-alert :deep(.arco-alert-body) {
  min-width: 0;
}

.demo-alert :deep(.arco-alert-content) {
  line-height: 1.5715;
}

.demo-alert .alert-close-btn.arco-btn {
  width: 24px;
  height: 24px;
  min-width: 24px;
  padding: 0;
  border: 0;
  background: transparent;
  color: currentColor;
  box-shadow: none;
  opacity: 0.72;
}

.demo-alert .alert-close-btn.arco-btn:hover {
  background: rgba(20, 35, 63, 0.08);
  opacity: 1;
}
</style>
