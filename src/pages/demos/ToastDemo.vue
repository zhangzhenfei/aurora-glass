<script setup>
import { onBeforeUnmount } from "vue";
import { Message } from "@arco-design/web-vue";

let timer = null;

function showSuccess() {
  Message.success({
    content: "已复制玻璃 CSS 片段",
    duration: 2800,
    closable: true,
    showIcon: true,
  });
}

function showInfo() {
  Message.info({
    content: "已切换到 G2 内容面板",
    duration: 2800,
    closable: true,
    showIcon: true,
  });
}

function showWarning() {
  Message.warning({
    content: "填充强度较低，请检查文字对比度",
    duration: 2800,
    closable: true,
    showIcon: true,
  });
}

function showError() {
  Message.error({
    content: "复制失败，请手动选择文本",
    duration: 2800,
    closable: true,
    showIcon: true,
  });
}

function showSequence() {
  window.clearTimeout(timer);
  Message.info({
    content: "正在同步材质参数…",
    duration: 2800,
    closable: true,
    showIcon: true,
  });
  timer = window.setTimeout(() => {
    timer = null;
    Message.success({
      content: "参数已同步",
      duration: 2800,
      closable: true,
      showIcon: true,
    });
  }, 650);
}

onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <div class="demo">
    <div class="demo-stage demo-stage-wrap">
      <a-button type="primary" size="medium" @click="showSuccess">成功提示</a-button>
      <a-button type="secondary" size="medium" @click="showInfo">信息提示</a-button>
      <a-button type="secondary" status="warning" size="medium" @click="showWarning">
        警告提示
      </a-button>
      <a-button type="primary" status="danger" size="medium" @click="showError">
        错误提示
      </a-button>
    </div>
    <div class="demo-foot">
      <span class="demo-note">轻提示约 2.8 秒后自动消失，可手动关闭。</span>
      <a-button type="secondary" size="small" @click="showSequence">连续触发</a-button>
    </div>
  </div>
</template>

<style scoped>
.demo-stage :deep(.arco-btn) {
  white-space: nowrap;
}
</style>
