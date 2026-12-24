<script setup>
import { computed, ref } from "vue";
import { CheckCircle2, CircleAlert, Mail } from "lucide-vue-next";

const value = ref("aurora@studio.design");
const error = ref("");
const disabled = ref(false);
const valid = computed(() => /^\S+@\S+\.\S+$/.test(value.value));

const inputAttrs = computed(() => ({
  id: "demo-email",
  type: "email",
  autocomplete: "email",
  "aria-invalid": Boolean(error.value),
  "aria-describedby": "demo-email-help",
}));

function validate(next = value.value) {
  if (!next.trim()) error.value = "请输入工作邮箱";
  else if (!/^\S+@\S+\.\S+$/.test(next)) error.value = "邮箱格式不完整，请检查 @ 后的域名";
  else error.value = "";
}

function handleInput(next) {
  value.value = next;
  if (error.value) validate(next);
}

function clearEmail() {
  value.value = "";
  error.value = "";
}

function fillSample() {
  value.value = "hello@aurora.design";
  error.value = "";
}

function fillError() {
  value.value = "aurora@studio";
  error.value = "邮箱格式不完整，请检查 @ 后的域名";
}
</script>

<template>
  <div class="demo">
    <div class="field-block">
      <label class="field-label" for="demo-email">工作邮箱</label>
      <a-input
        v-model="value"
        class="demo-input"
        size="large"
        :disabled="disabled"
        :error="Boolean(error)"
        allow-clear
        placeholder="name@studio.design"
        :input-attrs="inputAttrs"
        @input="handleInput"
        @clear="clearEmail"
        @blur="validate(value)"
      >
        <template #prefix>
          <Mail :size="16" aria-hidden="true" />
        </template>
      </a-input>
      <p
        id="demo-email-help"
        class="field-help"
        :class="{ 'is-error': Boolean(error) }"
        :role="error ? 'alert' : undefined"
      >
        <CircleAlert v-if="error" :size="13" aria-hidden="true" />
        <CheckCircle2 v-else-if="valid" :size="13" aria-hidden="true" />
        {{ error || "用于接收生成结果与导出通知" }}
      </p>
    </div>
    <div class="demo-foot">
      <div class="demo-actions">
        <a-button type="secondary" size="small" @click="fillSample">填入示例</a-button>
        <a-button type="secondary" size="small" @click="fillError">错误示例</a-button>
      </div>
      <a-checkbox v-model="disabled">禁用</a-checkbox>
    </div>
  </div>
</template>

<style scoped>
.demo-input {
  width: 100%;
}

.demo-input :deep(.arco-input-prefix) {
  color: var(--ag-text-muted, #52607a);
}
</style>
