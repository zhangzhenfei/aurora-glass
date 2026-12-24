<script setup>
import { useRouter } from "vue-router";
import { Sparkles } from "lucide-vue-next";

const router = useRouter();
</script>

<template>
  <div class="not-found g-card">
    <span class="icon-bubble">
      <Sparkles :size="20" />
    </span>
    <h1>没有找到这个页面</h1>
    <p>链接可能已变更，可以从总览或组件库继续浏览。</p>
    <div class="demo-actions">
      <a-button type="primary" size="small" @click="router.push('/overview')">返回总览</a-button>
      <a-button size="small" @click="router.push('/components')">浏览组件库</a-button>
    </div>
  </div>
</template>
