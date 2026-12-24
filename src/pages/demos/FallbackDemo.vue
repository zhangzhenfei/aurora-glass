<script setup>
import { ref } from "vue";
import { notify } from "../../shared/ui.js";

defineProps({
  id: { type: String, required: true },
});

const states = ["默认", "悬停", "聚焦", "禁用"];
const state = ref("默认");

function setState(next) {
  state.value = next;
  notify(`已切换到「${next}」状态`, "info");
}
</script>

<template>
  <div class="demo">
    <div class="demo-stage demo-stage-col">
      <span class="pill pill-soft">组件标识：{{ id }}</span>
      <p class="demo-note">当前状态：{{ state }}</p>
      <div class="demo-actions">
        <a-button
          v-for="item in states"
          :key="item"
          :type="state === item ? 'primary' : 'secondary'"
          size="small"
          @click="setState(item)"
        >
          {{ item }}
        </a-button>
      </div>
    </div>
  </div>
</template>
