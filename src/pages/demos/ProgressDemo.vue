<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { RefreshCw, Sparkles } from "lucide-vue-next";
import { clamp } from "../../shared/ui.js";

const value = ref(64);
const running = ref(false);
const done = computed(() => value.value >= 100);
let timer = null;

function stopTimer() {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
}

function startTimer() {
  stopTimer();
  timer = window.setInterval(() => {
    value.value = Math.min(100, value.value + 3);
    if (value.value >= 100) {
      running.value = false;
      stopTimer();
    }
  }, 120);
}

function step(delta) {
  running.value = false;
  value.value = clamp(value.value + delta, 0, 100);
}

function toggleAuto() {
  if (done.value) {
    value.value = 0;
    running.value = true;
    return;
  }
  running.value = !running.value;
}

function reset() {
  running.value = false;
  value.value = 0;
}

watch(running, (active) => {
  if (active) startTimer();
  else stopTimer();
});

onBeforeUnmount(stopTimer);
</script>

<template>
  <div class="demo">
    <div class="progress-head">
      <div>
        <strong>正在生成设计规范</strong>
        <p class="demo-note">
          {{ done ? "已完成，可继续下一步" : running ? "处理中，请勿重复提交…" : "已暂停 / 待继续" }}
        </p>
      </div>
      <span class="value-badge">{{ value }}%</span>
    </div>
    <div
      class="demo-progress"
      role="progressbar"
      aria-label="生成设计规范进度"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="value"
    >
      <div aria-hidden="true">
        <a-progress
          :percent="value / 100"
          :show-text="false"
          :stroke-width="8"
          :status="done ? 'success' : 'normal'"
        />
      </div>
    </div>
    <div class="progress-steps" aria-hidden="true">
      <span :class="{ 'is-on': value >= 33 }">解析需求</span>
      <span :class="{ 'is-on': value >= 66 }">匹配材质</span>
      <span :class="{ 'is-on': done }">输出方案</span>
    </div>
    <div class="demo-foot">
      <div class="demo-actions">
        <a-button type="secondary" size="small" @click="step(-10)">−10</a-button>
        <a-button type="secondary" size="small" @click="step(10)">+10</a-button>
        <a-button type="primary" size="small" @click="toggleAuto">
          <template v-if="done || !running" #icon>
            <RefreshCw v-if="done" :size="13" />
            <Sparkles v-else :size="13" />
          </template>
          {{ done ? "重新演示" : running ? "暂停" : "自动演示" }}
        </a-button>
      </div>
      <a-button type="secondary" size="small" @click="reset">重置</a-button>
    </div>
  </div>
</template>

<style scoped>
.demo-progress {
  width: 100%;
}

.demo-progress :deep(.arco-progress) {
  width: 100%;
}

.demo-progress :deep(.arco-progress-line),
.demo-progress :deep(.arco-progress-line-bar) {
  border-radius: 999px;
}
</style>
