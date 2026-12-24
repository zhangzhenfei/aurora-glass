<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  Button as AButton,
  Modal as AModal,
  Progress as AProgress,
  Radio as ARadio,
  RadioGroup as ARadioGroup,
  Select as ASelect,
  Skeleton as ASkeleton,
  SkeletonLine as ASkeletonLine,
  SkeletonShape as ASkeletonShape,
  Slider as ASlider,
  Textarea as ATextarea,
} from "@arco-design/web-vue";
import {
  Check,
  Copy,
  Eraser,
  Pencil,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-vue-next";
import PageHead from "../shared/PageHead.vue";
import SectionHead from "../shared/SectionHead.vue";
import { copyText, glassStyle, notify } from "../shared/ui.js";
import { useTheme } from "../shared/theme.js";

const QUICK_PROMPTS = [
  "健康管理 App 首页，蓝紫渐变与圆环进度",
  "SaaS 数据看板，浅色玻璃与柱状趋势",
  "品牌发布落地页，大字标题与材质样例",
];

const STYLE_OPTIONS = ["简约", "科技", "插画", "玻璃拟态", "线性"];

const COLOR_MOODS = [
  { id: "blue", name: "冰川蓝", c1: "#4F6BF5", c2: "#8B7BF7", soft: "#DCE4FF" },
  { id: "cyan", name: "极光青", c1: "#248FD6", c2: "#5B6BF5", soft: "#D5EEFF" },
  { id: "violet", name: "星云紫", c1: "#7357F5", c2: "#B47CF2", soft: "#E8DBFF" },
  { id: "rose", name: "晨曦粉", c1: "#D95F9C", c2: "#7B6EF5", soft: "#FFE0EC" },
  { id: "amber", name: "暖阳金", c1: "#D5843E", c2: "#D75F92", soft: "#FFE8D2" },
];

const GEN_STEPS = ["解析需求与风格", "匹配玻璃材质参数", "生成版式与组件层级"];
const WORKBENCH_PROGRESS = [14, 44, 74, 100];

const WORKBENCH_KINDS = [
  { kind: "app", label: "健康首页", desc: "圆环·指标" },
  { kind: "dashboard", label: "数据面板", desc: "柱图·指标" },
  { kind: "report", label: "每周洞察", desc: "渐变·进度" },
];

const router = useRouter();
const route = useRoute();
const { activeMaterials: materials } = useTheme();

function preferredMaterialId() {
  const queryId = typeof route.query.material === "string" ? route.query.material : "";
  if (materials.value.some((item) => item.id === queryId)) return queryId;
  if (materials.value.some((item) => item.id === "G2")) return "G2";
  return materials.value[0]?.id || "G2";
}

const prompt = ref(QUICK_PROMPTS[0]);
const style = ref("玻璃拟态");
const moodId = ref("blue");
const materialId = ref(preferredMaterialId());
const creativity = ref(70);
const error = ref("");
const selected = ref(0);
const history = ref([]);
const phase = ref("idle");
const step = ref(0);
const clearModalVisible = ref(false);
const promptInput = ref(null);

const timers = [];
let historySequence = 0;

const mood = computed(() => COLOR_MOODS.find((item) => item.id === moodId.value) || COLOR_MOODS[0]);
const material = computed(
  () => materials.value.find((item) => item.id === materialId.value),
);
const shellMaterial = computed(
  () => materials.value.find((item) => item.id === "G1"),
);
const shellGlassStyle = computed(() => glassStyle(shellMaterial.value));
const materialGlassStyle = computed(() => glassStyle(material.value));
const isWorking = computed(() => phase.value === "working");
const progressRatio = computed(
  () => WORKBENCH_PROGRESS[Math.min(step.value, WORKBENCH_PROGRESS.length - 1)] / 100,
);
const progressPercent = computed(() => Math.round(progressRatio.value * 100));
const selectedKind = computed(() => WORKBENCH_KINDS[selected.value] || WORKBENCH_KINDS[0]);
const moodOptions = COLOR_MOODS.map(({ id, name, c1, c2 }) => ({ value: id, label: name, c1, c2 }));

const moodVars = computed(() => ({
  "--c1": mood.value.c1,
  "--c2": mood.value.c2,
  "--c-soft": mood.value.soft,
}));

const reportStyle = computed(() => ({
  ...moodVars.value,
  background: `linear-gradient(155deg, rgba(10, 14, 30, 0.34), rgba(10, 14, 30, 0.34)), linear-gradient(155deg, ${mood.value.c1}, ${mood.value.c2})`,
}));

const promptTextareaAttrs = computed(() => ({
  id: "wb-prompt",
  "aria-invalid": error.value ? "true" : "false",
  "aria-describedby": error.value ? "wb-prompt-error" : "wb-prompt-hint",
  "aria-required": "true",
}));

function clearTimers() {
  while (timers.length) window.clearTimeout(timers.pop());
}

function focusPrompt() {
  nextTick(() => promptInput.value?.focus?.());
}

function runGeneration({ duration = 1650, onDone } = {}) {
  clearTimers();
  phase.value = "working";
  step.value = 0;
  selected.value = 0;
  timers.push(window.setTimeout(() => (step.value = 1), Math.round(duration * 0.26)));
  timers.push(window.setTimeout(() => (step.value = 2), Math.round(duration * 0.56)));
  timers.push(
    window.setTimeout(() => {
      step.value = 3;
      phase.value = "done";
      if (typeof onDone === "function") onDone();
    }, duration),
  );
}

function handlePromptChange() {
  if (error.value) error.value = "";
}

function validatePrompt() {
  const value = prompt.value.trim();
  if (!value) {
    error.value = "请输入设计需求后再生成";
    focusPrompt();
    return false;
  }
  if (prompt.value.length > 500) {
    error.value = "设计需求最多 500 字，请精简后再试";
    focusPrompt();
    return false;
  }
  return true;
}

function start() {
  if (!validatePrompt()) return;
  error.value = "";
  const snapshot = {
    prompt: prompt.value.trim(),
    style: style.value,
    moodName: mood.value.name,
    materialId: material.value.id,
  };
  runGeneration({
    duration: 1650,
    onDone: () => {
      history.value = [
        {
          id: `${Date.now()}-${historySequence++}`,
          ...snapshot,
        },
        ...history.value,
      ].slice(0, 4);
      notify(`已生成 3 套「${snapshot.style}」方案`, "success");
    },
  });
}

function regenerate() {
  if (!validatePrompt()) return;
  const nextStyle = style.value;
  runGeneration({
    duration: 1450,
    onDone: () => notify(`已重新生成 3 套「${nextStyle}」方案`, "success"),
  });
}

function resetGeneration() {
  clearTimers();
  phase.value = "idle";
  step.value = 0;
  selected.value = 0;
  focusPrompt();
}

function applyQuickPrompt(item) {
  prompt.value = item;
  error.value = "";
}

function selectConcept(index) {
  selected.value = index;
  notify(`已选用「${WORKBENCH_KINDS[index].label}」方案`, "success");
}

function restoreHistory(item) {
  prompt.value = item.prompt;
  style.value = item.style;
  moodId.value = COLOR_MOODS.find((entry) => entry.name === item.moodName)?.id || moodId.value;
  if (materials.value.some((entry) => entry.id === item.materialId)) materialId.value = item.materialId;
  error.value = "";
}

function clearHistory() {
  history.value = [];
  notify("已清空生成历史", "success");
}

async function copySpec() {
  const spec = [
    "Aurora Glass 方案规格",
    `需求：${prompt.value.trim()}`,
    `风格：${style.value} · 色彩：${mood.value.name}（${mood.value.c1} → ${mood.value.c2}）`,
    `材质：${material.value.id} ${material.value.name} · 填充 ${material.value.fill}% · 模糊 ${material.value.blur}px`,
    `创意强度：${creativity.value}%`,
    `选定结果：${selectedKind.value.label}`,
  ].join("\n");
  const ok = await copyText(spec);
  notify(ok ? "已复制方案规格摘要" : "复制失败，请手动复制", ok ? "success" : "danger");
}

function moodDotStyle(item) {
  const current = item?.c1 ? item : mood.value;
  return {
    display: "inline-block",
    width: "15px",
    height: "15px",
    flex: "none",
    borderRadius: "999px",
    border: "2px solid rgba(255,255,255,.92)",
    boxShadow: "0 2px 6px rgba(64,80,170,.24)",
    background: `linear-gradient(140deg, ${current.c1}, ${current.c2})`,
  };
}

function openOverview() {
  router.push("/overview");
}

watch(
  () => route.query.material,
  (value) => {
    if (typeof value === "string" && materials.value.some((item) => item.id === value)) {
      materialId.value = value;
    }
  },
);

onBeforeUnmount(clearTimers);
</script>

<template>
  <div class="page-stack wb-page">
    <PageHead
      title="AI 生成工作台"
      badge="studio 模式"
      description="把 G1 外壳、G2 面板与 G3 操作控件组合成完整创作流程：输入需求、选择风格与材质、模拟生成过程，并保留可继续修改的方案结果。"
    >
      <template #eyebrow>
        <Sparkles :size="13" /> TEMPLATES · AI 工作台
      </template>
      <template #actions>
        <a-button type="secondary" size="medium" @click="openOverview">
          <template #icon><SlidersHorizontal :size="15" /></template>打开材质调节器
        </a-button>
      </template>
    </PageHead>

    <section class="wb-stage" :style="{ backgroundImage: 'url(/aurora.webp)' }" aria-label="AI 工作台模板">
      <div class="wb-shell" :style="shellGlassStyle">
        <div class="wb-topbar">
          <div class="wb-brand">
            <span class="icon-bubble icon-bubble-light">
              <Sparkles :size="17" />
            </span>
            <div>
              <strong>AI 设计工作台</strong>
              <small>studio 模式 · 工作区最多两层模糊</small>
            </div>
          </div>
          <div class="wb-topbar-meta">
            <span class="pill pill-success"><i class="live-dot" /> 已连接</span>
            <span class="pill">{{ material.id }} · {{ material.name }}</span>
          </div>
        </div>

        <div class="wb-layout">
          <div class="wb-panel wb-input-panel">
            <div class="wb-panel-head">
              <span class="section-tag">01 · 需求</span>
              <strong>描述你的设计目标</strong>
            </div>

            <div class="wb-field">
              <div class="wb-field-head">
                <label for="wb-prompt">设计需求</label>
                <span :class="{ 'is-limit': prompt.length >= 500 }">{{ prompt.length }}/500</span>
              </div>
              <a-textarea
                ref="promptInput"
                v-model="prompt"
                :max-length="500"
                :auto-size="{ minRows: 3, maxRows: 5 }"
                :error="Boolean(error)"
                :textarea-attrs="promptTextareaAttrs"
                placeholder="例如：健康管理 App 首页，蓝紫渐变…"
                @update:model-value="handlePromptChange"
              />
              <p v-if="error" id="wb-prompt-error" class="field-help is-error" role="alert">{{ error }}</p>
              <p v-else id="wb-prompt-hint" class="field-help">最多 500 字，建议写明目标与输出格式</p>
              <div class="wb-quick-prompts" aria-label="灵感示例">
                <a-button
                  v-for="(item, index) in QUICK_PROMPTS"
                  :key="item"
                  type="text"
                  size="small"
                  class="quick-prompt"
                  :class="{ 'is-active': prompt === item }"
                  :aria-pressed="prompt === item"
                  @click="applyQuickPrompt(item)"
                >
                  <span>灵感 {{ index + 1 }}</span>{{ item }}
                </a-button>
              </div>
            </div>

            <div class="wb-option-block">
              <span id="wb-style-label" class="wb-option-label">风格选择</span>
              <a-radio-group
                v-model="style"
                type="button"
                size="small"
                class="style-chips style-chips-wrap wb-style-radio"
                aria-labelledby="wb-style-label"
              >
                <a-radio v-for="item in STYLE_OPTIONS" :key="item" :value="item">{{ item }}</a-radio>
              </a-radio-group>
            </div>

            <div class="wb-option-split">
              <div class="wb-option-block">
                <span id="wb-mood-label" class="wb-option-label">色彩倾向 · {{ mood.name }}</span>
                <a-select
                  v-model="moodId"
                  class="wb-mood-select"
                  :options="moodOptions"
                  aria-labelledby="wb-mood-label"
                >
                  <template #label="{ data }">
                    <span style="display: inline-flex; align-items: center; gap: var(--ag-space-8)">
                      <i :style="moodDotStyle(data)" />{{ data.label }}
                    </span>
                  </template>
                  <template #option="{ data }">
                    <span style="display: inline-flex; align-items: center; gap: var(--ag-space-8)">
                      <i :style="moodDotStyle(data)" />{{ data.label }}
                    </span>
                  </template>
                </a-select>
              </div>

              <div class="wb-option-block">
                <div class="wb-slider-head">
                  <span id="wb-creativity-label" class="wb-option-label">创意强度</span>
                  <output class="wb-slider-output" aria-live="polite">{{ creativity }}%</output>
                </div>
                <a-slider
                  v-model="creativity"
                  class="wb-creativity-slider"
                  :min="20"
                  :max="100"
                  :step="5"
                  :show-tooltip="false"
                  aria-labelledby="wb-creativity-label"
                />
              </div>
            </div>

            <div class="wb-option-block">
              <span id="wb-material-label" class="wb-option-label">结果容器材质</span>
              <a-radio-group
                v-model="materialId"
                size="small"
                type="button"
                class="wb-material-row wb-material-radio"
                aria-labelledby="wb-material-label"
              >
                <a-radio v-for="item in materials" :key="item.id" :value="item.id">
                  <strong>{{ item.id }}</strong>
                  <span>{{ item.name }}</span>
                </a-radio>
              </a-radio-group>
            </div>

            <div class="wb-actions">
              <a-button
                type="primary"
                size="large"
                class="wb-generate"
                :loading="isWorking"
                :disabled="isWorking"
                :aria-busy="isWorking"
                @click="start"
              >
                <template #icon>
                  <Wand2 v-if="!isWorking" :size="17" />
                </template>
                {{ isWorking ? "正在生成方案…" : "生成 3 套方案" }}
              </a-button>
              <a-button
                v-if="phase === 'done'"
                type="secondary"
                size="large"
                class="wb-edit"
                @click="resetGeneration"
              >
                <template #icon><Pencil :size="16" /></template>修改需求
              </a-button>
            </div>
          </div>

          <div class="wb-panel wb-output-panel" :style="materialGlassStyle" data-material="selected">
            <div class="wb-panel-head">
              <span class="section-tag">02 · 结果</span>
              <strong v-if="phase === 'idle'">生成结果将在这里展示</strong>
              <strong v-else-if="phase === 'working'">正在生成 3 套玻璃方案</strong>
              <strong v-else>生成结果 · 3 套</strong>
              <span v-if="phase === 'done'" class="pill pill-soft">{{ style }} · {{ mood.name }}</span>
            </div>

            <div v-if="phase === 'idle'" class="wb-empty">
              <div class="wb-empty-grid wb-empty-grid--three" aria-hidden="true">
                <div v-for="item in WORKBENCH_KINDS" :key="item.kind" class="wb-empty-slot">
                  <Sparkles :size="18" />
                  <span>{{ item.label }}</span>
                </div>
              </div>
              <p>点击「生成 3 套方案」，约 1.6 秒模拟解析、匹配材质与输出结果的完整过程。</p>
            </div>

            <div v-else-if="phase === 'working'" class="wb-working" aria-live="polite" aria-busy="true">
              <div class="wb-working-head">
                <div>
                  <strong>{{ GEN_STEPS[Math.min(step, GEN_STEPS.length - 1)] }}</strong>
                  <span>生成中锁定重复提交，输入与参数保持可编辑状态</span>
                </div>
                <span class="value-badge">{{ progressPercent }}%</span>
              </div>
              <a-progress
                class="wb-progress"
                :percent="progressRatio"
                :show-text="false"
                :stroke-width="6"
              />
              <div class="wb-step-row">
                <span
                  v-for="(label, index) in GEN_STEPS"
                  :key="label"
                  class="wb-step"
                  :class="index < step ? 'is-done' : index === step ? 'is-active' : 'is-todo'"
                >
                  <Check v-if="index < step" :size="13" />
                  <Sparkles v-else-if="index === step" :size="13" />
                  <i v-else />
                  {{ label }}
                </span>
              </div>
              <div class="wb-result-grid wb-result-grid--three" aria-hidden="true">
                <div v-for="item in WORKBENCH_KINDS" :key="item.kind" class="wb-skeleton-card">
                  <a-skeleton :animation="true" :loading="true">
                    <a-skeleton-shape shape="square" class="wb-skeleton-block" />
                    <a-skeleton-line :rows="2" :widths="['70%', '45%']" :line-height="7" :line-spacing="7" />
                  </a-skeleton>
                </div>
              </div>
            </div>

            <div v-else class="wb-result">
              <div class="wb-result-meta">
                <span>来源：AI 模拟生成 · 保留原需求，可重新生成或继续调整参数</span>
                <a-button type="secondary" size="small" @click="copySpec">
                  <template #icon><Copy :size="13" /></template>复制规格
                </a-button>
              </div>
              <div class="wb-result-grid wb-result-grid--three">
                <article
                  v-for="(item, index) in WORKBENCH_KINDS"
                  :key="item.kind"
                  class="wb-result-card"
                  :class="{ 'is-selected': selected === index }"
                >
                  <div
                    v-if="item.kind === 'app'"
                    class="concept concept-app"
                    :style="moodVars"
                    role="img"
                    :aria-label="`${item.label} · ${style} 首页预览`"
                  >
                    <div class="concept-top">
                      <span class="concept-dot" />
                      <small>早安</small>
                      <span class="concept-status">今日状态</span>
                    </div>
                    <div class="concept-hero">
                      <div>
                        <strong>7,892</strong>
                        <small>步 · 较昨日 +8%</small>
                      </div>
                      <div class="concept-ring" :style="{ '--p': '75%', '--ring': mood.c1 }">
                        <span>75%</span>
                      </div>
                    </div>
                    <div class="concept-mini-cards">
                      <div>
                        <small>心率</small>
                        <strong>72 <em>bpm</em></strong>
                        <div class="concept-spark">
                          <div class="mini-bars" :style="{ '--bar': mood.c2 }">
                            <i
                              v-for="(height, barIndex) in [38, 56, 42, 70, 48, 82]"
                              :key="barIndex"
                              :style="{ height: `${height}%`, opacity: 0.45 + (barIndex / 6) * 0.55 }"
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <small>睡眠</small>
                        <strong>7.8 <em>h</em></strong>
                        <div class="concept-spark">
                          <div class="mini-bars" :style="{ '--bar': mood.c1 }">
                            <i
                              v-for="(height, barIndex) in [54, 40, 66, 58, 74, 50]"
                              :key="barIndex"
                              :style="{ height: `${height}%`, opacity: 0.45 + (barIndex / 6) * 0.55 }"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    v-else-if="item.kind === 'dashboard'"
                    class="concept concept-dashboard"
                    :style="moodVars"
                    role="img"
                    :aria-label="`${item.label} · ${style} 数据概览预览`"
                  >
                    <div class="concept-top">
                      <span class="concept-dot" />
                      <small>数据概览</small>
                      <span class="concept-trend"><TrendingUp :size="12" /> +12.4%</span>
                    </div>
                    <div class="concept-metric">
                      <strong>12,875</strong>
                    </div>
                    <div class="concept-chart">
                      <div class="mini-bars" :style="{ '--bar': `linear-gradient(180deg, ${mood.c2}, ${mood.c1})` }">
                        <i
                          v-for="(height, barIndex) in [34, 48, 42, 66, 54, 80, 72, 92]"
                          :key="barIndex"
                          :style="{ height: `${height}%`, opacity: 0.45 + (barIndex / 8) * 0.55 }"
                        />
                      </div>
                    </div>
                    <div class="concept-mini-row">
                      <span><i :style="{ background: mood.c1 }" /> 步数 7,892</span>
                      <span><i :style="{ background: mood.c2 }" /> 时长 6.4h</span>
                    </div>
                  </div>

                  <div
                    v-else
                    class="concept concept-report"
                    :style="reportStyle"
                    role="img"
                    :aria-label="`${item.label} · ${style} 每周洞察预览`"
                  >
                    <div class="concept-top">
                      <span class="concept-dot" :style="{ background: '#fff' }" />
                      <small>Aurora Insight</small>
                    </div>
                    <strong class="concept-h">每周洞察</strong>
                    <p class="concept-sub">每一份坚持，都让状态更轻盈。</p>
                    <div class="concept-report-row">
                      <div class="concept-ring" :style="{ '--p': '87%', '--ring': '#ffffff' }">
                        <span>87</span>
                      </div>
                      <div class="mini-bars" :style="{ '--bar': 'rgba(255,255,255,.95)' }">
                        <i
                          v-for="(height, barIndex) in [34, 52, 44, 68, 58, 82, 62]"
                          :key="barIndex"
                          :style="{ height: `${height}%`, opacity: 0.45 + (barIndex / 7) * 0.55 }"
                        />
                      </div>
                    </div>
                  </div>

                  <div class="wb-result-card-foot">
                    <div>
                      <strong>{{ item.label }}</strong>
                      <small>{{ item.desc }}</small>
                    </div>
                    <a-button
                      :type="selected === index ? 'primary' : 'secondary'"
                      size="small"
                      :aria-pressed="selected === index"
                      @click="selectConcept(index)"
                    >
                      <template v-if="selected === index" #icon><Check :size="13" /></template>
                      {{ selected === index ? "已选用" : "选用" }}
                    </a-button>
                  </div>
                </article>
              </div>
              <div class="wb-result-foot">
                <a-button type="secondary" size="small" @click="regenerate">
                  <template #icon><RefreshCw :size="14" /></template>重试生成
                </a-button>
                <a-button type="secondary" size="small" @click="copySpec">
                  <template #icon><Copy :size="14" /></template>复制当前规格
                </a-button>
                <span class="wb-result-hint">
                  已选用：<strong>{{ selectedKind.label }}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="history.length" class="wb-history">
          <span class="wb-history-label">最近生成</span>
          <a-button
            v-for="item in history"
            :key="item.id"
            type="text"
            size="small"
            class="wb-history-item"
            :title="item.prompt"
            @click="restoreHistory(item)"
          >
            <span class="wb-history-text">
              {{ item.prompt.length > 22 ? `${item.prompt.slice(0, 22)}…` : item.prompt }}
            </span>
          </a-button>
          <a-button
            type="text"
            size="small"
            class="wb-clear-history"
            aria-label="清空生成历史"
            title="清空生成历史"
            @click="clearModalVisible = true"
          >
            <template #icon><Eraser :size="12" /></template>清空
          </a-button>
        </div>
      </div>
    </section>

    <section aria-label="流程要点">
      <SectionHead title="工作台流程要点" hint="来自 guide.flows · studio 模式" />
      <div class="flow-grid">
        <div class="flow-card g-card">
          <span class="flow-index">01</span>
          <strong>输入目标与参数</strong>
          <p>必填校验、500 字上限与灵感示例帮助快速开始。</p>
        </div>
        <div class="flow-card g-card">
          <span class="flow-index">02</span>
          <strong>生成中锁定提交</strong>
          <p>保留输入并提供明确进度，完成后可继续调整或重试。</p>
        </div>
        <div class="flow-card g-card">
          <span class="flow-index">03</span>
          <strong>完成后标明来源</strong>
          <p>保留原需求，提供选用、重试生成与复制规格。</p>
        </div>
      </div>
    </section>

    <a-modal
      v-model:visible="clearModalVisible"
      title="清空生成历史"
      ok-text="清空历史"
      cancel-text="取消"
      :width="420"
      modal-class="wb-clear-modal"
      @ok="clearHistory"
    >
      <p class="wb-modal-copy">将清除最近生成记录，不会删除当前提示词、参数或已生成方案。</p>
    </a-modal>
  </div>
</template>

<style scoped>
.wb-quick-prompts :deep(.quick-prompt.arco-btn) {
  display: flex;
  justify-content: flex-start;
  width: 100%;
  height: auto;
  min-height: 32px;
  padding: var(--ag-space-4) var(--ag-space-8);
  border: 1px solid rgba(255, 255, 255, 0.88);
  border-radius: 8px;
  background: rgba(238, 242, 255, 0.62);
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  text-align: left;
  white-space: normal;
  box-shadow: none;
}

.wb-quick-prompts :deep(.quick-prompt.arco-btn:hover),
.wb-quick-prompts :deep(.quick-prompt.arco-btn.is-active) {
  border-color: rgba(93, 110, 252, 0.34);
  background: #fff;
  color: var(--ag-text-primary, #14233f);
  box-shadow: none;
  filter: none;
  transform: none;
}

.wb-style-radio.arco-radio-group-button {
  max-width: 100%;
}

.wb-style-radio :deep(.arco-radio-button) {
  grid-column: span 3;
}

.wb-style-radio :deep(.arco-radio-button:nth-child(-n + 3)) {
  grid-column: span 2;
}

.wb-style-radio :deep(.arco-radio-button-content) {
  width: 100%;
}

.wb-style-radio :deep(.arco-radio-button:has(input:focus-visible)) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}

.wb-slider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
}

.wb-slider-output {
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-body);
  font-weight: 500;
  line-height: var(--ag-leading-body);
  font-variant-numeric: tabular-nums;
}

.wb-creativity-slider.arco-slider {
  margin: var(--ag-space-8) 0 var(--ag-space-4);
}

.wb-material-row.wb-material-radio.arco-radio-group-button {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--ag-space-8);
  padding: 0;
  background: transparent;
}

.wb-material-radio :deep(.arco-radio-button) {
  display: flex;
  align-items: center;
  min-width: 0;
  margin: 0;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.55);
  color: var(--ag-text-secondary, #4b5873);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.9);
  text-align: left;
}

.wb-material-radio :deep(.arco-radio-button::before) {
  display: none;
}

.wb-material-radio :deep(.arco-radio-button-content) {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ag-space-4);
  padding-block: var(--ag-space-8);
  width: 100%;
  min-width: 0;
}

.wb-material-radio :deep(.arco-radio-button-content strong) {
  font-size: var(--ag-size-small);
  font-weight: 400;
  line-height: var(--ag-leading-small);
}

.wb-material-radio :deep(.arco-radio-button:not(.arco-radio-checked) strong) {
  color: var(--ag-text-primary, #14233f);
}

.wb-material-radio :deep(.arco-radio-button-content > span) {
  max-width: 100%;
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  white-space: normal;
}

.wb-material-radio :deep(.arco-radio-button:not(.arco-radio-checked):hover) {
  background: #fff;
}

.wb-material-radio :deep(.arco-radio-button:has(input:focus-visible)) {
  outline: 2px solid var(--ag-focus, #3247b0);
  outline-offset: 2px;
}

.wb-actions :deep(.wb-generate.arco-btn) {
  flex: 1;
  border-radius: 12px;
}

.wb-actions :deep(.wb-edit.arco-btn) {
  border-radius: 12px;
}

.wb-output-panel {
  container-type: inline-size;
  transition: background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
}

.wb-input-panel {
  container-type: inline-size;
}

@container (max-width: 360px) {
  .wb-material-row.wb-material-radio.arco-radio-group-button {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .wb-option-split {
    grid-template-columns: 1fr;
    align-items: start;
  }
}

@container (max-width: 300px) {
  .wb-actions {
    flex-direction: column;
  }

  .wb-actions :deep(.wb-generate.arco-btn) {
    flex: none;
  }
}

@container (max-width: 360px) {
  .wb-style-radio.arco-radio-group-button {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    width: 100%;
    height: auto;
    row-gap: var(--ag-space-4);
  }

  .wb-style-radio :deep(.arco-radio-button) {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
  }

  .wb-style-radio :deep(.arco-radio-button-content) {
    padding-inline: var(--ag-space-4);
    text-align: center;
  }
}

.wb-empty-grid--three,
.wb-result-grid--three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.wb-progress.arco-progress {
  margin: 0;
}

.wb-progress :deep(.arco-progress-line) {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(115, 127, 154, 0.2);
  box-shadow: inset 0 1px 2px rgba(70, 88, 180, 0.12);
}

.wb-progress :deep(.arco-progress-line-bar-buffer) {
  display: none;
}

.wb-progress :deep(.arco-progress-line-bar) {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--ag-brand-blue, #5d6efc), var(--ag-brand-purple, #9e7dfb));
  box-shadow: 0 0 10px rgba(93, 110, 252, 0.4);
}

.wb-skeleton-card :deep(.arco-skeleton) {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  width: 100%;
}

.wb-skeleton-card :deep(.wb-skeleton-block) {
  width: 100%;
  height: 100px;
  border-radius: 11px;
  background: linear-gradient(100deg, rgba(214, 222, 246, 0.55) 25%, rgba(255, 255, 255, 0.85) 45%, rgba(214, 222, 246, 0.55) 65%);
  background-size: 240% 100%;
}

.wb-skeleton-card :deep(.arco-skeleton-line-row) {
  border-radius: 999px;
  background: linear-gradient(100deg, rgba(214, 222, 246, 0.55) 25%, rgba(255, 255, 255, 0.85) 45%, rgba(214, 222, 246, 0.55) 65%);
  background-size: 240% 100%;
}

.wb-history :deep(.wb-history-item.arco-btn) {
  justify-content: flex-start;
  min-width: 0;
  max-width: 100%;
}

.wb-history-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-history :deep(.wb-clear-history.arco-btn) {
  margin-left: auto;
  border: 1px solid rgba(172, 34, 71, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.46);
  color: var(--ag-danger, #ac2247);
  box-shadow: none;
}

.wb-modal-copy {
  margin: 0;
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

:global(.wb-clear-modal.arco-modal) {
  border: 1px solid var(--ag-g4-border);
  border-radius: var(--ag-g4-radius);
  background: var(--ag-g4-fill);
  box-shadow: var(--ag-g4-shadow);
  -webkit-backdrop-filter: blur(var(--ag-g4-blur)) saturate(var(--ag-glass-saturation));
  backdrop-filter: blur(var(--ag-g4-blur)) saturate(var(--ag-glass-saturation));
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  :global(.wb-clear-modal.arco-modal) {
    background: var(--ag-panel);
  }
}

@media (prefers-reduced-transparency: reduce) {
  :global(.wb-clear-modal.arco-modal) {
    background: var(--ag-panel);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

@container (max-width: 620px) {
  .wb-empty-grid--three,
  .wb-result-grid--three {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .wb-result-card:last-child:nth-child(odd),
  .wb-skeleton-card:last-child:nth-child(odd),
  .wb-empty-slot:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}

@container (max-width: 440px) {
  .wb-empty-grid--three,
  .wb-result-grid--three {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .wb-empty-grid--three,
  .wb-result-grid--three {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .wb-output-panel {
    transition: none;
  }
}
</style>
