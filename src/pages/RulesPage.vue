<script setup>
import { computed, nextTick, ref } from "vue";
import { useRouter } from "vue-router";
import { ArrowUpRight, Copy, Layers, Sparkles } from "lucide-vue-next";
import { components, guide } from "../system.js";
import { copyText, notify } from "../shared/ui.js";
import PageHead from "../shared/PageHead.vue";
import SectionHead from "../shared/SectionHead.vue";
import CopyButton from "../shared/CopyButton.vue";

const router = useRouter();
const principles = Array.isArray(guide.principles) ? guide.principles : [];
const rules = Array.isArray(guide.rules) ? guide.rules : [];
const flows = Array.isArray(guide.flows) ? guide.flows : [];
const modes = Array.isArray(guide.modes) ? guide.modes : [];
const componentMap = new Map(components.map((item) => [item.id, item]));

const allRulesText = computed(() => rules.map((rule, index) => `${index + 1}. ${rule}`).join("\n"));
const flowMode = ref("all");

function flowsFor(mode) {
  return mode === "all" ? flows : flows.filter((flow) => flow.mode === mode);
}

const flowModeOptions = computed(() => [
  { label: `全部流程（${flows.length}）`, value: "all" },
  ...modes.map((mode) => ({ label: `${mode.name}（${flowsFor(mode.id).length}）`, value: mode.id })),
]);
const visibleFlows = computed(() => flowsFor(flowMode.value));

function pad(index) {
  return String(index).padStart(2, "0");
}

function componentName(id) {
  return componentMap.get(id)?.name || id;
}

function componentHref(id) {
  return `#/components/${id}`;
}

function goComponent(event, id) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  router.push(`/components/${id}`);
}

function chooseMode(modeId) {
  flowMode.value = modeId;
  nextTick(() => {
    const target = document.getElementById("rules-flows");
    if (!target) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
}

async function copyAllRules() {
  const ok = await copyText(allRulesText.value);
  notify(ok ? `已复制全部 ${rules.length} 条规则` : "复制失败，请手动复制", ok ? "success" : "danger");
}
</script>

<template>
  <div class="page-stack rules-page">
    <PageHead
      title="设计规则"
      :badge="`${rules.length} 条规则`"
      description="把判断性约定写成简短可查的条款：先定场景，再用语义变量与玻璃层级；所有验收与 AI 生成都以这组规则为准。"
    >
      <template #eyebrow><Sparkles :size="13" /> AI RESOURCES · 规则</template>
      <template #actions>
        <a-button class="rules-copy-all" size="medium" @click="copyAllRules">
          <template #icon><Copy :size="15" /></template>
          复制全部规则
        </a-button>
      </template>
    </PageHead>

    <section v-if="modes.length" aria-label="页面模式">
      <SectionHead title="页面模式" hint="先按主要任务选择场景，再查看对应流程" />
      <div class="mode-grid">
        <a-card v-for="(mode, index) in modes" :key="mode.id" class="g-card mode-card" :bordered="false">
          <div class="mode-card-top">
            <a-tag size="small" :bordered="false" color="arcoblue">{{ mode.id }}</a-tag>
            <span class="mode-index">{{ pad(index + 1) }}</span>
          </div>
          <h3>{{ mode.name }}</h3>
          <p>{{ mode.rule }}</p>
          <a-button class="mode-action" size="small" @click="chooseMode(mode.id)">
            <template #icon><Layers :size="13" /></template>
            查看对应流程
          </a-button>
        </a-card>
      </div>
    </section>

    <section v-if="principles.length" aria-label="设计原则">
      <SectionHead title="设计原则" hint="遇到取舍时，按此顺序判断" />
      <div class="principles-grid">
        <a-card
          v-for="(principle, index) in principles"
          :key="principle"
          class="g-card principle-card"
          :bordered="false"
        >
          <span class="principle-index">{{ pad(index + 1) }}</span>
          <p>{{ principle }}</p>
        </a-card>
      </div>
    </section>

    <section aria-label="规则清单">
      <SectionHead title="执行规则" hint="与 guide.rules 保持一致">
        <template #action>
          <CopyButton
            :text="allRulesText"
            label="复制规则"
            copied-label="已复制"
            toast="已复制全部规则"
            size="small"
          />
        </template>
      </SectionHead>
      <div class="rules-grid">
        <a-card v-for="(rule, index) in rules" :key="rule" class="g-card rule-item" :bordered="false">
          <span class="rule-num">{{ pad(index + 1) }}</span>
          <p>{{ rule }}</p>
          <CopyButton
            icon-only
            :text="rule"
            title="复制此规则"
            label="复制此规则"
            toast="已复制该条规则"
            size="small"
          />
        </a-card>
      </div>
    </section>

    <section v-if="flows.length" id="rules-flows" aria-label="关键任务流程">
      <SectionHead title="关键任务流程" hint="来自 guide.flows · 覆盖正常路径与异常分支">
        <template #action>
          <a-select
            v-model="flowMode"
            class="rules-mode-select"
            :options="flowModeOptions"
            size="small"
            aria-label="筛选任务流程模式"
          />
        </template>
      </SectionHead>
      <div v-if="visibleFlows.length" class="flows-grid">
        <a-card
          v-for="flow in visibleFlows"
          :key="`${flow.mode}-${flow.name}`"
          class="g-card flow-detail-card ag-solid"
          :bordered="false"
        >
          <div class="flow-detail-head">
            <div>
              <a-tag size="small" :bordered="false" color="purple">{{ flow.mode }}</a-tag>
              <h3>{{ flow.name }}</h3>
            </div>
            <ArrowUpRight :size="17" aria-hidden="true" />
          </div>
          <div class="flow-components">
            <a
              v-for="id in flow.components || []"
              :key="id"
              class="pill pill-link"
              :href="componentHref(id)"
              @click="goComponent($event, id)"
            >
              {{ componentName(id) }}
            </a>
          </div>
          <ol class="flow-steps">
            <li v-for="step in flow.steps || []" :key="step">{{ step }}</li>
          </ol>
          <div v-if="Array.isArray(flow.exceptions) && flow.exceptions.length" class="flow-exceptions">
            <strong>异常与边界</strong>
            <ul>
              <li v-for="item in flow.exceptions" :key="item">{{ item }}</li>
            </ul>
          </div>
        </a-card>
      </div>
      <a-alert v-else type="info" show-icon>该模式暂无任务流程，请切换其他模式查看。</a-alert>
    </section>
  </div>
</template>

<style scoped>
:deep(.arco-card.g-card > .arco-card-body) {
  padding: 0;
}

.rules-page :deep(.rules-copy-all) {
  border-radius: 10px;
}

:deep(.mode-card) {
  min-width: 0;
}

:deep(.mode-card > .arco-card-body) {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ag-space-8);
  padding: 0;
}

.mode-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  width: 100%;
}

.mode-index {
  color: var(--ag-text-muted, #52607a);
  font-family: var(--ag-font-mono);
  font-size: var(--ag-size-small);
  font-weight: 700;
}

:deep(.mode-card h3) {
  margin: 0;
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-subheading);
  font-weight: var(--ag-weight-subheading, 500);
  line-height: 1.5;
}

:deep(.mode-card p) {
  flex: 1;
  margin: 0;
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

:deep(.mode-action) {
  margin-top: var(--ag-space-4);
}

:deep(.principle-card > .arco-card-body) {
  display: flex;
  flex: 1;
  align-items: flex-start;
  gap: var(--ag-space-8);
  min-width: 0;
  padding: 0;
}

:deep(.rule-item > .arco-card-body) {
  display: flex;
  flex: 1;
  align-items: flex-start;
  gap: var(--ag-space-8);
  min-width: 0;
  padding: 0;
}

:deep(.flow-detail-card > .arco-card-body) {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding: 0;
}

:deep(.rules-mode-select) {
  width: 176px;
}

@media (max-width: 767px) {
  .mode-grid {
    grid-template-columns: 1fr;
  }

  :deep(.rules-mode-select) {
    width: 100%;
  }

  .rules-page :deep(#rules-flows .section-head) {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
