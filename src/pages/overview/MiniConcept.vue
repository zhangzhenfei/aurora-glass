<script setup>
import { ArrowUpRight, TrendingUp } from "lucide-vue-next";

defineProps({
  kind: { type: String, required: true },
  mood: { type: Object, required: true },
  styleName: { type: String, default: "玻璃拟态" },
});

const labels = { app: "健康首页", dashboard: "数据面板", report: "每周洞察" };
const metrics = [
  { label: "心率", value: 72, unit: "bpm", color: "var(--c2)", bars: [38, 56, 42, 70, 48, 82] },
  { label: "睡眠", value: 7.8, unit: "h", color: "var(--c1)", bars: [54, 40, 66, 58, 74, 50] },
];
const charts = {
  dashboard: [34, 48, 42, 66, 54, 80, 72, 92],
  report: [34, 52, 44, 68, 58, 82, 62],
};

function barStyle(height, index, count) {
  return { height: `${height}%`, opacity: 0.45 + (index / count) * 0.55 };
}
</script>

<template>
  <div
    class="concept"
    :class="`concept-${kind}`"
    :style="{ '--c1': mood.c1, '--c2': mood.c2, '--c-soft': mood.soft }"
    role="img"
    :aria-label="`${labels[kind]}预览`"
  >
    <div class="concept-top">
      <span class="concept-dot" />
      <template v-if="kind === 'app'">
        <small>早安 · {{ styleName }}</small>
        <span class="concept-status">今日状态</span>
      </template>
      <template v-else-if="kind === 'dashboard'">
        <small>{{ styleName }} · 数据概览</small>
        <ArrowUpRight :size="13" />
      </template>
      <small v-else>Aurora Insight · {{ styleName }}</small>
    </div>

    <template v-if="kind === 'app'">
      <div class="concept-hero">
        <div><strong>7,892</strong><small>步 · 较昨日 +8%</small></div>
        <div class="concept-ring" style="--ring: var(--c1)"><span>75%</span></div>
      </div>
      <div class="concept-mini-cards">
        <div v-for="metric in metrics" :key="metric.label">
          <small>{{ metric.label }}</small>
          <strong>{{ metric.value }} <em>{{ metric.unit }}</em></strong>
          <div class="concept-spark">
            <div class="mini-bars" :style="{ '--bar': metric.color }" aria-hidden="true">
              <i v-for="(height, index) in metric.bars" :key="index" :style="barStyle(height, index, metric.bars.length)" />
            </div>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <div v-if="kind === 'dashboard'" class="concept-metric">
        <strong>12,875</strong>
        <span class="concept-trend"><TrendingUp :size="11" /> +12.4%</span>
      </div>
      <template v-else>
        <strong class="concept-h">每周洞察</strong>
        <p class="concept-sub">每一份坚持，都让状态更轻盈。</p>
      </template>
      <div :class="kind === 'dashboard' ? 'concept-chart' : 'concept-report-row'">
        <div v-if="kind === 'report'" class="concept-ring" style="--p: 87%"><span>87</span></div>
        <div class="mini-bars" aria-hidden="true">
          <i v-for="(height, index) in charts[kind]" :key="index" :style="barStyle(height, index, charts[kind].length)" />
        </div>
      </div>
      <div v-if="kind === 'dashboard'" class="concept-mini-row">
        <span><i style="background: var(--c1)" /> 步数 7,892</span>
        <span><i style="background: var(--c2)" /> 时长 6.4h</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.concept-dashboard .mini-bars {
  --bar: linear-gradient(180deg, var(--c2), var(--c1));
}

.concept-report .mini-bars {
  --bar: rgba(255, 255, 255, 0.95);
}
</style>
