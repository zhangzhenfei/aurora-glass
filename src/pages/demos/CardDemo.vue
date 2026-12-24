<script setup>
import { computed, ref } from "vue";
import { useTheme } from "../../shared/theme.js";
import { Check, Heart, Sparkles } from "lucide-vue-next";
import { notify } from "../../shared/ui.js";

const { activeMaterials } = useTheme();
const panel = computed(() => activeMaterials.value.find((item) => item.id === "G2"));
const liked = ref(false);
const selected = ref(false);

function toggleSelected() {
  selected.value = !selected.value;
}

function handleCardKeydown(event) {
  if (event.target !== event.currentTarget) return;
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  toggleSelected();
}

function toggleLiked() {
  const wasLiked = liked.value;
  liked.value = !wasLiked;
  notify(wasLiked ? "已取消收藏" : "已收藏 G2 内容面板", wasLiked ? "info" : "success");
}
</script>

<template>
  <div class="demo">
    <a-card
      hoverable
      class="showcase-card"
      :class="{ 'is-selected': selected }"
      role="button"
      tabindex="0"
      :aria-pressed="selected"
      aria-label="选择 G2 内容面板"
      @click="toggleSelected"
      @keydown="handleCardKeydown"
    >
      <div class="showcase-card-top">
        <div class="showcase-thumb" style="background-image: url(/aurora.webp)">
          <div class="showcase-thumb-glass">
            <Sparkles :size="18" aria-hidden="true" />
            <span>G2</span>
          </div>
        </div>
        <div class="showcase-card-copy">
          <div class="showcase-title-row">
            <strong>G2 内容面板</strong>
            <a-button
              type="text"
              shape="circle"
              size="small"
              class="heart-btn"
              :class="{ 'is-liked': liked }"
              :aria-label="liked ? '取消收藏' : '收藏卡片'"
              :aria-pressed="liked"
              @click.stop="toggleLiked"
            >
              <template #icon>
                <Heart :size="16" :fill="liked ? 'currentColor' : 'none'" />
              </template>
            </a-button>
          </div>
          <p>生成区、设置卡片与短内容的默认容器，兼顾通透质感与文字可读性。</p>
          <div class="chip-row">
            <span class="pill">填充 {{ panel.fill }}%</span>
            <span class="pill">模糊 {{ panel.blur }}px</span>
          </div>
        </div>
      </div>
      <div class="showcase-card-foot">
        <span class="demo-note">{{ selected ? "已选用 · 再次点击取消" : "点击卡片选用材质" }}</span>
        <span class="card-select-mark" :class="{ 'is-on': selected }">
          <Check v-if="selected" :size="13" :stroke-width="2.6" aria-hidden="true" />
          {{ selected ? "已选用" : "选用" }}
        </span>
      </div>
    </a-card>
    <div class="demo-foot">
      <span class="demo-note">支持 Enter / Space 选用，收藏按钮独立响应</span>
    </div>
  </div>
</template>

<style scoped>
.showcase-card.arco-card :deep(.arco-card-body) {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  padding: 0;
}

.showcase-card.arco-card {
  padding: var(--ag-space-8);
}

.showcase-card:hover {
  transform: translateY(-2px);
}

.showcase-card:hover .showcase-thumb {
  transform: none;
}

.showcase-card .heart-btn.arco-btn {
  width: 28px;
  height: 28px;
  min-width: 28px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.92);
  background: rgba(255, 255, 255, 0.68);
  color: var(--ag-text-muted, #52607a);
  box-shadow: none;
}

.showcase-card .heart-btn.arco-btn:hover {
  color: #c42a52;
  background: #fff;
}

.showcase-card .heart-btn.is-liked.arco-btn {
  color: #c42a52;
  background: rgba(255, 232, 240, 0.92);
  border-color: rgba(196, 42, 82, 0.2);
}
</style>
