<script setup>
import { ExternalLink, Globe2, ShieldCheck, Sparkles } from "lucide-vue-next";
import { guide } from "../system.js";
import PageHead from "../shared/PageHead.vue";
import CopyButton from "../shared/CopyButton.vue";

const sources = Array.isArray(guide.sources) ? guide.sources : [];

function sourceHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function pad(index) {
  return String(index).padStart(2, "0");
}
</script>

<template>
  <div class="page-stack sources-page">
    <PageHead
      title="参考来源"
      :badge="`${sources.length} 个来源`"
      description="组件规则、令牌命名、层级表达与无障碍检查参考了以下公开设计系统与标准；外部资料只作方法依据，实际落地以本系统变量与 CSS 为准。"
    >
      <template #eyebrow><Sparkles :size="13" /> AI RESOURCES · 来源</template>
    </PageHead>

    <div class="source-grid">
      <a-card v-for="(source, index) in sources" :key="source.url" class="g-card source-card" :bordered="false">
        <div class="source-head">
          <span class="icon-bubble"><Globe2 :size="18" /></span>
          <a-tag class="source-index" size="small" :bordered="false">{{ pad(index + 1) }}</a-tag>
        </div>
        <h2>{{ source.name }}</h2>
        <p>{{ source.lesson }}</p>
        <div class="source-foot">
          <span class="source-host">{{ sourceHost(source.url) }}</span>
          <div class="source-actions">
            <CopyButton
              class="source-copy-btn"
              :text="source.url"
              label="复制链接"
              copied-label="已复制"
              toast="已复制来源链接"
              size="small"
            />
            <a-tooltip content="在新窗口打开外部来源">
              <a-button
                type="primary"
                size="small"
                :href="source.url"
                target="_blank"
                rel="noreferrer noopener"
              >
                访问来源 <ExternalLink :size="13" />
              </a-button>
            </a-tooltip>
          </div>
        </div>
      </a-card>
    </div>

    <a-alert class="source-note" type="info" show-icon>
      <template #icon><ShieldCheck :size="16" /></template>
      外部链接在新窗口打开；若网络不可用，页面内规则与组件示例仍可完整使用。
    </a-alert>
  </div>
</template>

<style scoped>
:deep(.arco-card.g-card > .arco-card-body) {
  padding: 0;
}

:deep(.source-card > .arco-card-body) {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--ag-space-8);
  min-width: 0;
  padding: 0;
}

:deep(.source-index.arco-tag) {
  height: auto;
  min-height: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: rgba(82, 96, 122, 0.62);
  font-family: var(--ag-font-mono);
  font-size: var(--ag-size-small);
  font-weight: 700;
  line-height: 1;
  box-shadow: none;
}

:deep(.source-copy-btn) {
  border-radius: 8px;
}

:deep(.source-note.arco-alert) {
  margin-top: var(--ag-space-8);
  align-items: flex-start;
  border-radius: 14px;
  border-color: rgba(255, 255, 255, 0.86);
  background: rgba(255, 255, 255, 0.5);
  color: var(--ag-text-secondary, #4b5873);
}

:deep(.source-note .arco-alert-content) {
  color: inherit;
}

:deep(.source-note .arco-alert-icon) {
  margin-top: var(--ag-space-4);
  color: var(--ag-action-blue, #3856cc);
}
</style>
