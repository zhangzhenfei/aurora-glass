<script setup>
import { Code2, Sparkles, Type as TypeIcon } from "lucide-vue-next";
import { kit, tokens, typeScale } from "../../system.js";
import { toCssSize } from "../../shared/ui.js";
import CopyButton from "../../shared/CopyButton.vue";
import PageHead from "../../shared/PageHead.vue";
import SectionHead from "../../shared/SectionHead.vue";
import TokenChip from "./TokenChip.vue";

const TYPE_SAMPLES = {
  display: "极光之上，清晰生长",
  headline: "让设计系统回到同一把尺",
  title: "Aurora Glass 设计规范",
  subtitle: "全场景玻璃组件规范",
  heading: "材质与信息层级",
  section: "Arco 间距与栅格",
  subheading: "本次更新的核心内容",
  body: "以明亮浅蓝紫为底，用通透白描边与柔和投影区分信息层级，让关键操作与结果始终清晰可见。",
  compact: "紧凑视图 · 每行显示一条记录",
  small: "编号 AG-204 · 8 项 · 更新于 10:24",
  data: "12,875",
};

const TYPE_LABELS = {
  display: "展示标题 · Aurora 定制",
  headline: "一级标题 · Arco h1",
  title: "二级标题 · Arco h2",
  subtitle: "三级标题 · Arco h3",
  heading: "四级标题 · Arco h4",
  section: "五级标题 · Arco h5",
  subheading: "六级标题 · Arco h6",
  body: "正文",
  compact: "紧凑正文",
  small: "计数与非关键元数据",
  data: "数据强调 · Aurora 定制",
};

const scale = Object.keys(typeScale).map((name) => ({
  name,
  label: TYPE_LABELS[name],
  size: tokens[`size-${name}`],
  leading: tokens[`leading-${name}`],
  weight: tokens[`weight-${name}`],
}));

const extraTokens = Object.entries(tokens).filter(([key]) => /^(font|size|leading|weight)-/.test(key));
const dataBars = [34, 48, 42, 64, 58, 80, 72, 92];
const roles = Object.entries(kit.textRoles).map(([key, role]) => {
  const [size, leading] = typeScale[role.typography];
  return { key, ...role, size, leading };
});
const fileHint = "支持 PNG、JPG 格式，单张图片不超过 10\u00A0MB。";

function specimenStyle(row) {
  return {
    fontSize: toCssSize(row.size, "14px"),
    lineHeight: toCssSize(row.leading, "22px"),
    fontWeight: Number(row.weight) || 400,
  };
}
</script>

<template>
  <div class="type-page page-stack">
    <PageHead
      title="字体与层级"
      :badge="`${scale.length} 级字阶`"
      description="正文和主要信息用 14/22px，重要任务标题用 500 字重。仅补充说明降低颜色对比度。卡片标题用 16/24px、500 字重。"
    >
      <template #eyebrow>
        <Sparkles :size="13" aria-hidden="true" /> FOUNDATIONS · 排版
      </template>
    </PageHead>

    <section aria-label="阅读对照">
      <SectionHead title="阅读对照" hint="帮助文字影响操作，空间不足时允许换行" />
      <div class="reading-grid">
        <div class="reading-card g-card">
          <h3>帮助文字 · 12 与 14px</h3>
          <div class="reading-pair">
            <span class="bad-example">不推荐 · 12px</span>
            <p class="tiny-example">{{ fileHint }}</p>
          </div>
          <div class="reading-pair">
            <span class="good-example">推荐 · 14px</span>
            <p>{{ fileHint }}</p>
          </div>
        </div>
        <div class="reading-card g-card">
          <h3>同为 14/22px，颜色区分主次</h3>
          <p class="reading-guide">
            正文用 <code class="inline-code">text-body</code>，帮助文字用
            <code class="inline-code">text-secondary</code>。
          </p>
          <div class="reading-example">
            <span>上传封面</span>
            <p>{{ fileHint }}</p>
          </div>
        </div>
        <div class="reading-card g-card">
          <h3>小字白名单</h3>
          <div class="reading-pair">
            <span>12/18px · 可省略的信息</span>
            <p>仅用于徽标计数、编号、版本和非必要时间。</p>
          </div>
          <div class="reading-pair">
            <span>13/21px · 明确的紧凑模式</span>
            <p>标签、参数值、操作和纠错提示仍用 14px。窄屏时让说明换行，不缩小字号。</p>
          </div>
        </div>
      </div>
    </section>

    <section aria-label="文字角色">
      <SectionHead title="文字角色" hint="textRoles · 按当前配色解析" />
      <div class="role-grid g-card ag-solid" role="table" aria-label="文字角色字段表">
        <div class="role-head" role="row">
          <span role="columnheader">示例</span>
          <span role="columnheader">角色名</span>
          <span role="columnheader">字号/行高</span>
          <span role="columnheader">字重</span>
          <span role="columnheader">颜色</span>
        </div>
        <div v-for="role in roles" :key="role.key" class="role-row" role="row">
          <span
            class="role-specimen"
            role="cell"
            :data-text-role="role.key"
            :style="{ ...specimenStyle(role), color: `var(--ag-${role.color})` }"
          >{{ role.label }}</span>
          <div class="role-field role-field-name" role="cell">
            <span class="role-mobile-label">角色名</span>
            <code class="role-name">{{ role.key }}</code>
          </div>
          <div class="role-field role-field-size" role="cell">
            <span class="role-mobile-label">字号/行高</span>
            <code class="role-size">{{ role.size }}/{{ role.leading }}</code>
          </div>
          <div class="role-field role-field-weight" role="cell">
            <span class="role-mobile-label">字重</span>
            <code class="role-weight">{{ role.weight }}</code>
          </div>
          <div class="role-field role-field-color" role="cell">
            <span class="role-mobile-label">颜色</span>
            <span class="role-color">
              <i class="role-swatch" :style="{ background: `var(--ag-${role.color})` }" aria-hidden="true" />
              <code>{{ role.color }}</code>
            </span>
          </div>
        </div>
      </div>
    </section>

    <section aria-label="字体族">
      <SectionHead title="字体族" hint="优先本地系统字体，避免网络字体加载阻塞" />
      <div class="font-grid">
        <div class="font-card g-card">
          <div class="font-card-top">
            <span class="sample-kicker">
              <TypeIcon :size="14" aria-hidden="true" /> 界面与正文
            </span>
            <CopyButton
              icon-only
              :text="String(tokens['font-sans'] ?? '')"
              title="复制 font-sans"
              toast="已复制 --ag-font-sans"
            />
          </div>
          <div class="font-specimen-sans">极光玻璃 Aa 0123</div>
          <code>--ag-font-sans: {{ tokens["font-sans"] }}</code>
        </div>
        <div class="font-card g-card">
          <div class="font-card-top">
            <span class="sample-kicker">
              <Code2 :size="14" aria-hidden="true" /> 数据与代码
            </span>
            <CopyButton
              icon-only
              :text="String(tokens['font-mono'] ?? '')"
              title="复制 font-mono"
              toast="已复制 --ag-font-mono"
            />
          </div>
          <div class="font-specimen-mono">G2 · 12,875 · 20px · 14/22</div>
          <code>--ag-font-mono: {{ tokens["font-mono"] }}</code>
        </div>
      </div>
    </section>

    <section aria-label="字阶">
      <SectionHead
        title="Arco 基线字阶"
        hint="36/32/28/24/20/16px 对应 h1–h6 · 正文 14 / 紧凑 13 / 元数据 12"
      />
      <div class="type-list g-card">
        <div v-for="row in scale" :key="row.name" class="type-row">
          <div class="type-meta">
            <span class="pill pill-soft">{{ row.name }}</span>
            <strong>{{ row.label }}</strong>
            <code>{{ row.size }} / {{ row.leading }} / {{ row.weight }}</code>
          </div>
          <div
            class="type-specimen"
            :class="{ 'is-data': row.name === 'data' }"
            :style="specimenStyle(row)"
          >
            {{ TYPE_SAMPLES[row.name] }}
          </div>
        </div>
      </div>
    </section>

    <section class="type-demo-grid" aria-label="排版应用示例">
      <div class="type-article g-card ag-solid">
        <span class="pill pill-soft">四级标题 24 / 正文与说明 14</span>
        <h2>让数据与操作保持呼吸感</h2>
        <p>
          正文用 <code class="inline-code">text-body</code>，描述用 <code class="inline-code">text-secondary</code>。
          长文使用实底，正文对比度目标为 10:1。玻璃合成后正文至少 7:1，说明至少 5.5:1。
        </p>
        <div class="type-article-foot">
          <span>更新于 2026-12-21</span>
          <span>阅读约 2 分钟</span>
        </div>
      </div>
      <div class="type-data-card g-card">
        <div class="type-data-head">
          <span>生成方案总量</span>
          <span class="pill pill-success">+12.4%</span>
        </div>
        <strong>12,875</strong>
        <div class="type-data-bars" aria-hidden="true">
          <i v-for="(height, index) in dataBars" :key="index" :style="{ height: `${height}%` }" />
        </div>
        <span class="type-data-note">自定义数据强调 32px · 等宽数字对齐 · 单位与周期明确标注</span>
      </div>
    </section>

    <section aria-label="排版变量">
      <SectionHead title="排版变量" hint="点击复制变量引用" />
      <div class="token-chip-grid">
        <TokenChip v-for="[name, value] in extraTokens" :key="name" :name="name" :value="value" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.reading-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: var(--ag-space-16);
}

.reading-card {
  display: grid;
  align-content: start;
  gap: var(--ag-space-16);
  min-width: 0;
  padding: var(--ag-space-16);
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  overflow-wrap: anywhere;
}

.reading-card h3 {
  margin: 0;
  color: var(--ag-text-primary);
  font-size: var(--ag-size-subheading);
  line-height: var(--ag-leading-subheading);
  font-weight: 500;
}

.reading-card p {
  margin: 0;
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.reading-guide .inline-code {
  white-space: nowrap;
}

.reading-pair {
  display: grid;
  gap: var(--ag-space-4);
  min-width: 0;
}

.reading-card .tiny-example {
  font-size: var(--ag-size-small);
  line-height: var(--ag-leading-small);
}

.reading-example {
  display: grid;
  gap: var(--ag-space-4);
  padding: var(--ag-space-16);
  border: 1px solid var(--ag-line-soft);
  border-radius: var(--ag-radius-md);
  background: var(--ag-bg-field);
}

.reading-example span,
.reading-example p {
  margin: 0;
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  font-weight: 400;
}

.reading-example span {
  color: var(--ag-text-body);
}

.reading-example p {
  color: var(--ag-text-secondary);
}

.bad-example { color: var(--ag-danger); }
.good-example { color: var(--ag-success); }

.role-grid {
  padding: var(--ag-space-8) var(--ag-space-16);
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.role-head,
.role-row {
  display: grid;
  grid-template-columns: minmax(160px, 1.35fr) minmax(120px, 1fr) 76px 56px minmax(132px, 0.85fr);
  align-items: center;
  column-gap: var(--ag-space-16);
  min-width: 0;
}

.role-head {
  padding: var(--ag-space-8);
  border-bottom: 1px solid var(--ag-line-soft);
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  font-weight: 500;
}

.role-row {
  padding: var(--ag-space-16) var(--ag-space-8);
  border-bottom: 1px solid var(--ag-line-soft);
}

.role-row:last-child {
  border-bottom: 0;
}

.role-specimen {
  min-width: 0;
  overflow-wrap: anywhere;
}

.role-field {
  display: flex;
  align-items: center;
  gap: var(--ag-space-8);
  min-width: 0;
}

.role-mobile-label {
  display: none;
  flex: none;
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  font-weight: 400;
  white-space: nowrap;
}

.role-name,
.role-color code {
  font-family: var(--ag-font-mono);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  white-space: nowrap;
}

.role-name {
  color: var(--ag-text-body);
}

.role-size,
.role-weight {
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.role-color {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-8);
  min-width: 0;
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  white-space: nowrap;
}

.role-color code {
  color: var(--ag-text-secondary);
}

.role-swatch {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--ag-line-strong);
}

@media (max-width: 767px) {
  .role-grid {
    padding: var(--ag-space-8);
  }

  .role-head {
    display: none;
  }

  .role-row {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
      "specimen specimen"
      "name name"
      "size weight"
      "color color";
    align-items: start;
    gap: var(--ag-space-8) var(--ag-space-16);
    padding: var(--ag-space-16) var(--ag-space-8);
  }

  .role-specimen { grid-area: specimen; }
  .role-field-name { grid-area: name; }
  .role-field-size { grid-area: size; }
  .role-field-weight { grid-area: weight; }
  .role-field-color { grid-area: color; }

  .role-mobile-label {
    display: inline;
  }
}
</style>
