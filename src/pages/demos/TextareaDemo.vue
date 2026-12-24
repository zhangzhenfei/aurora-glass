<script setup>
import { computed, ref } from "vue";

const max = 120;
const longSample =
  "为一款健康管理 App 设计首页，风格简洁现代，主色调为蓝紫渐变，包含个人数据卡片、每周趋势图、今日目标进度与底部导航，留白舒展并保持清晰层级。";
const value = ref("为一款健康管理 App 设计首页，风格简洁现代，主色调为蓝紫渐变。");
const count = computed(() => value.value.length);
const reached = computed(() => count.value >= max);
const empty = computed(() => count.value === 0);

const textareaAttrs = computed(() => ({
  id: "demo-prompt",
  "aria-invalid": empty.value,
  "aria-describedby": "demo-prompt-help",
}));
</script>

<template>
  <div class="demo">
    <div class="field-block">
      <div class="field-label-row">
        <label class="field-label" for="demo-prompt">设计需求</label>
        <span class="char-count" :class="{ 'is-limit': reached }">{{ count }}/{{ max }}</span>
      </div>
      <a-textarea
        v-model="value"
        class="demo-textarea"
        :auto-size="{ minRows: 4, maxRows: 4 }"
        :max-length="max"
        :error="empty"
        placeholder="描述页面目标、风格与必须包含的模块…"
        :textarea-attrs="textareaAttrs"
      />
      <p
        id="demo-prompt-help"
        class="field-help"
        :class="{ 'is-error': empty, 'is-warn': reached }"
        :role="empty ? 'alert' : undefined"
      >
        <template v-if="empty">请先填写设计需求，至少 1 个字。</template>
        <template v-else-if="reached">已达到 120 字上限，可精简后再输入。</template>
        <template v-else>输入内容会实时保留，字数接近上限时给出提示。</template>
      </p>
    </div>
    <div class="demo-foot">
      <div class="demo-actions">
        <a-button type="secondary" size="small" @click="value = longSample">填入长文案</a-button>
        <a-button type="secondary" size="small" @click="value = ''">清空</a-button>
      </div>
      <span class="demo-note">上限 {{ max }} 字</span>
    </div>
  </div>
</template>

<style scoped>
.demo-textarea { width: 100%; }
</style>
