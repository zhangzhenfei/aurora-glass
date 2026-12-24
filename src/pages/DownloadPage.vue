<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowRight,
  BookOpenCheck,
  Braces,
  Check,
  Download,
  FileCode2,
  FileJson,
  Globe2,
  Layers,
  ListChecks,
  PackageOpen,
  ScrollText,
  Sparkles,
} from "lucide-vue-next";
import { components, cssText, exportKit, guide, kit, tokens } from "../system.js";
import { darkTokens } from "../tokens.js";
import { useTheme } from "../shared/theme.js";
import { copyText, notify } from "../shared/ui.js";
import { getComponentGroups } from "../shared/icons.js";
import cssSizes from "../shared/cssSizes.json";
import PageHead from "../shared/PageHead.vue";
import SectionHead from "../shared/SectionHead.vue";
import CopyButton from "../shared/CopyButton.vue";
import CodeBlock from "../shared/CodeBlock.vue";

const router = useRouter();
const version = computed(() => guide.version || "1.0.0");
const rules = Array.isArray(guide.rules) ? guide.rules : [];
const checklist = Array.isArray(guide.checklist) ? guide.checklist : [];
const sources = Array.isArray(guide.sources) ? guide.sources : [];
const { activeTokens, paletteId } = useTheme();
const tokenCount = Object.keys(tokens).length;
const componentGroups = getComponentGroups(components);
const colorKeys = Object.keys(tokens).filter(
  (key) => key !== "button-radius" && !/^(font|size|leading|weight|space|radius|control|shadow|motion|glass|g[1-4])-/.test(key),
);
const origin = typeof window === "undefined" ? "" : window.location.origin;
const downloadFileName = computed(() => `aurora-glass-${version.value}.json`);
const manifestFile = kit.integration.manifestFile;
const exampleFiles = kit.integration.exampleFiles;
const singleFile = computed(() => `aurora-glass.${paletteId.value}.css`);
const currentPaletteName = computed(
  () => kit.palettes.find((item) => item.id === paletteId.value)?.name || paletteId.value,
);

const downloading = ref(false);
const guideVisible = ref(false);
const resourceTab = ref("code");
const integrationKind = ref("html");
const cssPanels = ref([]);
let downloadTimer = null;

onBeforeUnmount(() => window.clearTimeout(downloadTimer));

const integrationExampleFile = computed(() =>
  integrationKind.value === "arco" ? "" : exampleFiles[integrationKind.value],
);

const TOKEN_CATEGORY_LABELS = {
  color: "色彩与语义色",
  type: "字体与字阶",
  space: "间距、圆角与控件",
  material: "玻璃材质 G1–G4",
  effect: "阴影与动效",
  component: "组件别名与遮罩",
};

function tokenCategory(key) {
  if (/^g[1-4]-/.test(key) || key === "glass-saturation") return "material";
  if (/^(font|size|leading|weight)-/.test(key)) return "type";
  if (/^(space|radius|control)-/.test(key)) return "space";
  if (/^(shadow|motion)-/.test(key)) return "effect";
  if (/^(button|field|overlay)-/.test(key)) return "component";
  return "color";
}

const tokenRows = computed(() => Object.entries(activeTokens.value).map(([key, value]) => {
  const category = tokenCategory(key);
  return {
    key,
    value: String(value),
    category,
    categoryLabel: TOKEN_CATEGORY_LABELS[category],
  };
}));
const tokenQuery = ref("");
const tokenCategoryFilter = ref("all");
const tokenCategoryOptions = [
  { label: "全部变量", value: "all" },
  ...Object.entries(TOKEN_CATEGORY_LABELS).map(([value, label]) => ({ label, value })),
];
const filteredTokens = computed(() => {
  const query = tokenQuery.value.trim().toLowerCase();
  return tokenRows.value.filter((row) => {
    const inCategory = tokenCategoryFilter.value === "all" || row.category === tokenCategoryFilter.value;
    const inQuery = !query || row.key.toLowerCase().includes(query) || row.value.toLowerCase().includes(query);
    return inCategory && inQuery;
  });
});

const componentGroupFilter = ref("all");
const componentGroupOptions = computed(() => [
  { label: "全部分组", value: "all" },
  ...componentGroups.map((group) => ({ label: `${group.name}（${group.items.length}）`, value: group.name })),
]);
const filteredComponents = computed(() =>
  componentGroupFilter.value === "all"
    ? components
    : components.filter((item) => item.group === componentGroupFilter.value),
);

const files = computed(() => [
  {
    href: "/aurora-glass.json",
    name: "aurora-glass.json",
    desc: "完整 AI 资源包：guide、components、tokens、darkTokens、typeScale、cssText 与使用说明",
    meta: `${tokenCount} 变量 · ${components.length} 组件 · ${rules.length} 规则`,
    icon: FileJson,
  },
  {
    href: "/foundation.tokens.json",
    name: "foundation.tokens.json",
    desc: "基础变量子集，便于单独接入设计令牌或生成其他格式",
    meta: "DTCG 基础变量",
    icon: Braces,
  },
  {
    href: "/aurora-tokens.css",
    name: "aurora-tokens.css",
    desc: "独立 --ag-* 自定义属性，可直接接入已有 UI 库与样式，不改变布局",
    sizes: cssSizes.tokens,
    icon: Braces,
  },
  {
    href: "/aurora-glass.css",
    name: "aurora-glass.css",
    desc: "通用标准样式：已含 --ag-* 变量与 .ag-glass / .ag-btn / .ag-field / .ag-tag 等类",
    sizes: cssSizes.glass,
    icon: FileCode2,
  },
  {
    href: "/aurora-arco.css",
    name: "aurora-arco.css",
    desc: "可选专用适配层：仅适用于 Arco Design Vue 2.59，映射 Arco 变量、玻璃与交互状态",
    sizes: cssSizes.adapter,
    icon: Layers,
  },
  {
    href: `/${singleFile.value}`,
    name: singleFile.value,
    displayName: `单配色 · ${currentPaletteName.value}`,
    desc: "只包含当前配色，切换顶栏配色可下载其他版本。",
    sizes: cssSizes.palettes[paletteId.value],
    icon: FileCode2,
  },
  {
    href: `/${manifestFile}`,
    name: manifestFile,
    desc: "AI 资源清单：文件入口、配色作用域，以及 typographyPolicy 的小字白名单与反例",
    meta: "AI 资源清单 · 小字白名单与反例",
    icon: ScrollText,
  },
]);

const manifest = computed(() => [
  ["instructions", "AI 使用顺序与边界说明"],
  ["guide", `原则、模式、${rules.length} 条规则、流程与验收清单`],
  ["components", `${components.length} 个组件：use / avoid / states / keyboard / example / vars`],
  ["integration", "跨框架接入：使用入口、配色作用域、示例源文件，以及 HTML、Vue、React、已有样式库示例"],
  ["arco", "仅 Arco Design Vue 2.59：可选专用适配层、主题规则与组件 Vue 示例"],
  ["tokens", `${tokenCount} 个变量：色彩、字阶、间距、圆角、阴影、动效与 G1–G4`],
  ["darkTokens", `${Object.keys(darkTokens).length} 个深色覆盖：画布、文字、动作色、焦点、状态色与 G1–G4`],
  ["palettes", `${kit.palettes.length} 套玻璃配色，包含明暗模式和各自的变量覆盖值`],
  ["cssText", "通用标准样式：--ag-* 变量、.ag-* 组件类与降级规则"],
  ["typeScale", `${Object.keys(kit.typeScale || {}).length} 级字号 / 行高 / 字重三元组`],
  ["textRoles", `${Object.keys(kit.textRoles).length} 个文字角色，指定字阶、颜色和字重。默认用 14/22px，说明与帮助只降低颜色对比度。`],
  ["typographyPolicy", "小字号白名单、使用理由与反例，限制 12/13px 的泛化"],
]);

const companionLinks = [
  { path: "/resources/rules", label: "规则", icon: BookOpenCheck },
  { path: "/resources/checklist", label: "验收清单", icon: ListChecks },
  { path: "/resources/sources", label: "来源", icon: Globe2 },
  { path: "/components", label: `组件库（${components.length}）`, icon: Sparkles },
];

const integrationOptions = [
  { value: "html", label: "HTML", language: "html" },
  { value: "vue", label: "Vue", language: "vue" },
  { value: "react", label: "React", language: "jsx" },
  { value: "css", label: "已有样式库", language: "css" },
  { value: "arco", label: "Arco Vue", language: "vue" },
];

const selectedIntegration = computed(() =>
  integrationOptions.find((item) => item.value === integrationKind.value),
);

const integrationSize = computed(() => {
  if (integrationKind.value === "css") return cssSizes.tokens;
  if (integrationKind.value === "arco") return cssSizes.arco;
  return cssSizes.glass;
});

const integrationHelp = computed(() => {
  if (integrationKind.value === "css") {
    return "已有样式库使用 aurora-tokens.css，将示例中的 .project-card、.project-primary 替换为实际选择器；库的 Portal/Teleport 挂载点同步到 data-ag-palette 配色作用域，不改控件几何与交互。";
  }
  const location =
    integrationKind.value === "html"
      ? "aurora-glass.css 与示例同目录，路径可按项目调整"
      : "aurora-glass.css 与示例同目录";
  return `${location}；data-ag-palette="forest-dark" 可挂在 html 或局部容器上，不改控件几何与交互。`;
});

const arcoEntryExample = `import { createApp } from "vue"
import ArcoVue from "@arco-design/web-vue"
import "@arco-design/web-vue/dist/arco.css"
import "./aurora-glass.css"
import "./aurora-arco.css"
import App from "./App.vue"

// 主题只切根节点属性，不重建应用
document.documentElement.dataset.theme = "aurora"

document.body.setAttribute("arco-theme", "dark")
document.body.dataset.palette = "forest-dark"

createApp(App).use(ArcoVue).mount("#app")`;

const arcoExample = `<script setup>
import { ref } from "vue"

const brief = ref("")
<\/script>

<template>
  <a-card :bordered="false">
    <h2>生成简报</h2>
    <a-input v-model="brief" placeholder="例如本季度产品反馈" />
    <a-button type="primary">预览简报</a-button>
  </a-card>
</template>`;

function pad(index) {
  return String(index).padStart(2, "0");
}

function absoluteFileUrl(href) {
  return `${origin}${href}`;
}

function go(path) {
  router.push(path);
}

function resetTokenFilters() {
  tokenQuery.value = "";
  tokenCategoryFilter.value = "all";
}

async function handleExport() {
  if (downloading.value) return;
  if (typeof exportKit !== "function") {
    notify("导出接口不可用，请使用下方直链下载", "danger");
    return;
  }
  downloading.value = true;
  try {
    const result = exportKit();
    if (result && typeof result.then === "function") await result;
    notify("AI 资源包已开始下载，独立文件也可在下方直链下载", "success");
  } catch {
    notify("下载失败，请使用下方独立文件直链", "danger");
  } finally {
    window.clearTimeout(downloadTimer);
    downloadTimer = window.setTimeout(() => {
      downloading.value = false;
    }, 700);
  }
}

async function copyTokensJson() {
  const ok = await copyText(JSON.stringify(tokens, null, 2));
  notify(ok ? "已复制 tokens JSON" : "复制失败，请手动复制", ok ? "success" : "danger");
}
</script>

<template>
  <div class="page-stack download-page">
    <PageHead
      title="下载 AI 资源包"
      :badge="`v${version}`"
      description="原生 HTML、Vue 和 React 可直接用已含变量的通用样式，已有组件库可单独下载 CSS 变量并映射主题。按文件分别 gzip 估算首次加载，仅计 Aurora CSS。"
    >
      <template #eyebrow><Sparkles :size="13" /> AI RESOURCES · 下载</template>
    </PageHead>

    <a-card class="g-card download-hero" :bordered="false">
      <div class="download-hero-main">
        <div class="download-hero-head">
          <span class="download-icon"><PackageOpen :size="26" /></span>
          <div>
            <span class="sample-kicker"><Sparkles :size="14" /> AURORA GLASS · AI KIT</span>
            <h2>Aurora Glass 极光玻璃资源包</h2>
            <p>把设计规则、组件示例和验收清单一起交给 AI，沿用项目已有技术栈。</p>
          </div>
        </div>
        <div class="download-stats">
          <div><strong>{{ tokenCount }}</strong><span>设计变量</span></div>
          <div><strong>{{ components.length }}</strong><span>交互组件</span></div>
          <div><strong>{{ rules.length }}</strong><span>执行规则</span></div>
          <div><strong>{{ checklist.length }}</strong><span>验收条目</span></div>
          <div>
            <strong>{{ cssSizes.glass.gzip }} KiB</strong>
            <span>CSS gzip</span>
          </div>
        </div>
        <div class="download-actions">
          <a-button
            class="download-export-btn"
            type="primary"
            size="large"
            :loading="downloading"
            :disabled="downloading"
            @click="handleExport"
          >
            <template #icon><Download :size="17" /></template>
            {{ downloading ? "正在准备下载…" : "下载 JSON 资源包" }}
          </a-button>
          <CopyButton
            class="download-copy-btn"
            :text="cssText"
            label="复制全部 CSS"
            copied-label="已复制 CSS"
            toast="已复制标准版 CSS"
            size="large"
          />
          <a-button class="download-copy-btn" size="large" @click="copyTokensJson">
            <template #icon><Braces :size="16" /></template>
            复制 tokens JSON
          </a-button>
        </div>
        <p class="download-hint">
          文件名 <code>{{ downloadFileName }}</code> · 导出内容包含全部数据与 CSS，不包含演示区临时样式。
        </p>
        <a-alert class="download-inline-note" type="info" show-icon>
          一键导出完整 JSON，也可使用下方独立文件直链按需下载或复制地址。无需额外 JS，AI 资源包和示例图片无需随应用加载。
        </a-alert>
      </div>

      <div class="download-hero-side">
        <div class="download-side-head">
          <span class="download-side-title">资源包内容</span>
          <a-button class="manifest-guide-btn" size="small" @click="guideVisible = true">查看使用说明</a-button>
        </div>
        <ul class="download-manifest">
          <li v-for="[key, desc] in manifest" :key="key">
            <span class="manifest-check"><Check :size="13" :stroke-width="2.5" /></span>
            <div>
              <code>{{ key }}</code>
              <span>{{ desc }}</span>
            </div>
          </li>
        </ul>
      </div>
    </a-card>

    <section aria-label="文件直链">
      <SectionHead title="文件直链" hint="可下载或复制地址接入其他工具与构建流程" />
      <div class="download-files">
        <a-card v-for="file in files" :key="file.href" class="g-card download-file" :bordered="false">
          <span class="icon-bubble"><component :is="file.icon" :size="19" /></span>
          <div class="download-file-copy">
            <strong :title="file.displayName ? file.name : undefined">{{ file.displayName || file.name }}</strong>
            <p>{{ file.desc }}</p>
            <span v-if="file.sizes" class="file-size">
              <span class="size-nowrap">原始 {{ file.sizes.raw }} KiB</span>
              <span class="size-nowrap">gzip {{ file.sizes.gzip }} KiB</span>
            </span>
            <span v-else>{{ file.meta }}</span>
          </div>
          <div class="download-file-actions">
            <CopyButton
              class="download-file-copy-btn"
              :text="absoluteFileUrl(file.href)"
              label="复制链接"
              copied-label="已复制"
              :toast="`已复制 ${file.name} 链接`"
              size="small"
            />
            <a-button
              type="secondary"
              size="small"
              :href="file.href"
              :download="file.name"
            >
              <Download :size="14" /> 下载
            </a-button>
          </div>
        </a-card>
      </div>
    </section>

    <a-card class="g-card download-resource-card ag-solid" :bordered="false">
      <a-tabs v-model:active-key="resourceTab" class="download-resource-tabs" type="rounded" lazy-load>
        <a-tab-pane key="code" title="接入示例">
          <div class="integration-toolbar">
            <span class="integration-toolbar-label">接入方式</span>
            <a-select
              v-model="integrationKind"
              class="integration-select"
              :options="integrationOptions"
              size="small"
              aria-label="选择接入示例"
            />
            <a-button
              v-if="integrationExampleFile"
              type="secondary"
              size="small"
              :href="`/${integrationExampleFile}`"
              :download="integrationExampleFile"
            >
              <Download :size="14" /> 下载 {{ integrationExampleFile }}
            </a-button>
          </div>
          <p class="integration-size">
            <span class="size-nowrap">接入增量</span>
            <span class="size-nowrap">原始 {{ integrationSize.raw }} KiB</span>
            <span class="size-nowrap">gzip 约 {{ integrationSize.gzip }} KiB</span>
          </p>
          <p v-if="integrationKind === 'arco'" class="integration-help">
            先引入 Arco Vue 的样式，再依次引入 aurora-glass.css 和 aurora-arco.css。增量仅计这两份 CSS，主题切换沿用 data-theme、arco-theme 和 data-palette。
          </p>
          <p v-else class="integration-help">{{ integrationHelp }}</p>
          <div v-if="integrationKind === 'arco'" class="download-code-grid">
            <CodeBlock
              :code="arcoEntryExample"
              title="Vue 入口注册 Arco"
              language="javascript"
              :max-height="300"
              copy-label="复制入口代码"
              copy-toast="已复制 Vue 入口代码"
            />
            <CodeBlock
              :code="arcoExample"
              title="Arco Vue 组件"
              language="vue"
              :max-height="300"
              copy-label="复制 Vue 代码"
              copy-toast="已复制 Arco Vue 示例"
            />
          </div>
          <div v-else class="download-code-grid">
            <CodeBlock
              class="download-code-wide"
              :code="kit.integration.examples[integrationKind]"
              :title="`${selectedIntegration.label} · 接入示例`"
              :language="selectedIntegration.language"
              :max-height="300"
              :copy-label="`复制${selectedIntegration.label}接入代码`"
              :copy-toast="`已复制${selectedIntegration.label}接入示例`"
            />
          </div>
          <a-alert class="download-inline-note" type="info" show-icon>
            示例仅演示结构与变量，业务事件、权限和数据访问需结合项目实现。
          </a-alert>
        </a-tab-pane>

        <a-tab-pane key="tokens" :title="`变量表（${tokenCount}）`">
          <div class="resource-toolbar">
            <a-input
              v-model="tokenQuery"
              class="resource-search"
              placeholder="搜索变量名或值"
              allow-clear
              size="small"
              :input-attrs="{ 'aria-label': '搜索设计变量' }"
            />
            <a-select
              v-model="tokenCategoryFilter"
              class="resource-filter"
              :options="tokenCategoryOptions"
              size="small"
              aria-label="筛选变量分类"
            />
            <span class="resource-count">显示 {{ filteredTokens.length }} / {{ tokenCount }}</span>
          </div>
          <div v-if="filteredTokens.length" class="resource-table-wrap ag-solid">
            <table class="resource-table">
              <caption>设计变量表</caption>
              <thead>
                <tr><th scope="col">变量</th><th scope="col">当前配色值</th><th scope="col">分类</th></tr>
              </thead>
              <tbody>
                <tr v-for="row in filteredTokens" :key="row.key">
                  <th scope="row"><code>--ag-{{ row.key }}</code></th>
                  <td><code class="token-value">{{ row.value }}</code></td>
                  <td><a-tag size="small" :bordered="false">{{ row.categoryLabel }}</a-tag></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="resource-empty">
            <a-alert type="info" show-icon>没有匹配的变量，调整关键词或分类后重试。</a-alert>
            <a-button size="small" @click="resetTokenFilters">清空筛选</a-button>
          </div>
        </a-tab-pane>

        <a-tab-pane key="components" :title="`组件表（${components.length}）`">
          <div class="resource-toolbar">
            <a-select
              v-model="componentGroupFilter"
              class="resource-filter resource-group-filter"
              :options="componentGroupOptions"
              size="small"
              aria-label="筛选组件分组"
            />
            <span class="resource-count">显示 {{ filteredComponents.length }} / {{ components.length }}</span>
          </div>
          <div class="resource-table-wrap ag-solid">
            <table class="resource-table resource-component-table">
              <caption>组件规则表</caption>
              <thead>
                <tr>
                  <th scope="col">组件</th>
                  <th scope="col">分组</th>
                  <th scope="col">用途与避坑</th>
                  <th scope="col">关键变量</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in filteredComponents" :key="item.id">
                  <th scope="row">
                    <strong>{{ item.name }}</strong>
                    <code>{{ item.id }}</code>
                  </th>
                  <td><a-tag size="small" :bordered="false">{{ item.group }}</a-tag></td>
                  <td>
                    <span>{{ item.use }}</span>
                    <small>{{ item.avoid }}</small>
                  </td>
                  <td>
                    <div class="resource-vars">
                      <code v-for="token in item.vars" :key="token">--ag-{{ token }}</code>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </a-tab-pane>
      </a-tabs>
    </a-card>

    <a-collapse
      v-model:active-key="cssPanels"
      class="download-preview g-card ag-solid"
      :bordered="false"
      expand-icon-position="right"
    >
      <a-collapse-item key="css">
        <template #header>
          <span class="css-preview-title">
            <ScrollText :size="16" />
            <span>查看标准 CSS 摘要（<span class="size-nowrap">{{ cssSizes.glass.raw }} KiB</span>）</span>
          </span>
        </template>
        <template #extra>
          <div class="css-preview-extra" @click.stop>
            <a-tag size="small" :bordered="false">cssText</a-tag>
            <CopyButton
              :text="cssText"
              label="复制 CSS"
              icon-only
              title="复制标准 CSS"
              toast="已复制标准 CSS"
              size="small"
            />
          </div>
        </template>
        <pre class="code-pre" tabindex="0"><code>{{ cssText }}</code></pre>
      </a-collapse-item>
    </a-collapse>

    <div class="download-links g-card">
      <div>
        <strong>配套资源</strong>
        <span>导出前先确认规则与验收项，或浏览全部组件示例。</span>
      </div>
      <div class="download-links-row">
        <a
          v-for="link in companionLinks"
          :key="link.path"
          class="pill pill-link pill-lg"
          :href="`#${link.path}`"
          @click.prevent="go(link.path)"
        >
          <component :is="link.icon" :size="14" />
          {{ link.label }}
          <ArrowRight :size="13" />
        </a>
      </div>
      <div class="download-links-meta">
        <span><FileJson :size="13" /> {{ colorKeys.length }} 个色彩 / 组件语义色变量</span>
        <span><Sparkles :size="13" /> {{ componentGroups.length }} 个组件分组 · {{ sources.length }} 个参考来源</span>
      </div>
    </div>

    <a-modal
      v-model:visible="guideVisible"
      title="AI 资源使用说明"
      :width="640"
      hide-cancel
      ok-text="关闭"
    >
      <div class="guide-modal">
        <div class="guide-modal-head">
          <a-tag color="arcoblue" :bordered="false">v{{ version }}</a-tag>
          <span>按以下顺序读取资源，避免把示例值当作业务约束。</span>
        </div>
        <ol class="guide-steps ag-solid">
          <li v-for="(instruction, index) in kit.instructions" :key="instruction">
            <span>{{ pad(index + 1) }}</span>
            <p>{{ instruction }}</p>
          </li>
        </ol>
      </div>
    </a-modal>
  </div>
</template>

<style scoped>
:deep(.arco-card.g-card > .arco-card-body) {
  padding: 0;
}

:deep(.download-hero > .arco-card-body) {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  gap: var(--ag-space-16);
  padding: 0;
}

.download-side-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  margin-bottom: var(--ag-space-8);
}

.download-side-head .download-side-title {
  margin-bottom: 0;
}

:deep(.manifest-guide-btn) {
  flex: none;
}

:deep(.download-inline-note.arco-alert) {
  align-items: flex-start;
  border-radius: 12px;
  border-color: rgba(56, 86, 204, 0.12);
  background: rgba(244, 247, 255, 0.72);
  color: var(--ag-text-secondary, #4b5873);
}

:deep(.download-inline-note .arco-alert-content) {
  color: inherit;
}

:deep(.download-inline-note .arco-alert-icon) {
  color: var(--ag-action-blue, #3856cc);
}

:deep(.download-file > .arco-card-body) {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--ag-space-8);
  width: 100%;
  min-width: 0;
  padding: 0;
}

:deep(.download-file-copy-btn) {
  border-radius: 8px;
}

.download-file-copy strong,
.download-file-copy p {
  overflow-wrap: anywhere;
}

.download-file-copy p {
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

:deep(.download-resource-card.arco-card > .arco-card-body) {
  padding: var(--ag-space-8) var(--ag-space-16) var(--ag-space-16);
}

:deep(.download-resource-tabs .arco-tabs-content) {
  padding-top: var(--ag-space-8);
}

.integration-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  margin-bottom: var(--ag-space-8);
}

.integration-toolbar-label {
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  font-weight: 500;
}

:deep(.integration-select) {
  width: 180px;
  max-width: 100%;
}

.integration-help {
  margin: 0 0 var(--ag-space-8);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.integration-size {
  display: flex;
  flex-wrap: wrap;
  column-gap: var(--ag-space-8);
  margin: 0 0 var(--ag-space-8);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.file-size {
  display: flex;
  flex-wrap: wrap;
  column-gap: var(--ag-space-8);
}

.size-nowrap {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.download-code-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ag-space-8);
  margin-bottom: var(--ag-space-8);
}

:deep(.download-code-grid .code-block) {
  min-width: 0;
}

:deep(.download-code-grid .download-code-wide) {
  grid-column: 1 / -1;
}

.resource-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  margin-bottom: var(--ag-space-8);
}

:deep(.resource-search) {
  width: min(100%, 240px);
}

:deep(.resource-filter) {
  width: 160px;
}

:deep(.resource-group-filter) {
  width: 200px;
}

.resource-count {
  margin-left: auto;
  color: var(--ag-text-muted, #52607a);
  font-size: var(--ag-size-body);
  white-space: nowrap;
}

.resource-table-wrap {
  max-height: 430px;
  overflow: auto;
  border: 1px solid var(--ag-border-soft);
  border-radius: 14px;
}

.resource-table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

.resource-table caption {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.resource-table th,
.resource-table td {
  padding: var(--ag-space-8) var(--ag-space-8);
  text-align: left;
  vertical-align: top;
  color: var(--ag-text-body);
  border-bottom: 1px solid var(--ag-border-soft);
}

.resource-table thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--ag-panel);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  font-weight: 700;
  white-space: nowrap;
}

.resource-table tbody tr:last-child th,
.resource-table tbody tr:last-child td {
  border-bottom: 0;
}

.resource-table tbody th {
  font-weight: 500;
}

.resource-table code {
  color: var(--ag-action-blue, #3856cc);
  font-family: var(--ag-font-mono);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  overflow-wrap: anywhere;
}

.resource-table .token-value {
  color: var(--ag-text-body);
  font-weight: 500;
}

.resource-component-table {
  min-width: 760px;
}

.resource-component-table tbody th strong {
  display: block;
  font-size: var(--ag-size-body);
}

.resource-component-table tbody th code {
  display: block;
  margin-top: var(--ag-space-4);
  color: var(--ag-text-muted, #52607a);
  font-weight: 500;
}

.resource-component-table td > span {
  display: block;
  color: var(--ag-text-body);
}

.resource-component-table td small {
  display: block;
  margin-top: var(--ag-space-4);
  color: var(--ag-text-secondary);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.resource-vars {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ag-space-4);
}

.resource-vars code {
  padding: var(--ag-space-4) var(--ag-space-8);
  border-radius: 6px;
  background: rgba(93, 110, 252, 0.09);
}

.resource-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ag-space-8);
}

:deep(.download-preview) {
  overflow: hidden;
  border-radius: 18px;
}

:deep(.download-preview .arco-collapse-item) {
  border-bottom: 0;
}

:deep(.download-preview .arco-collapse-item-header) {
  color: var(--ag-text-primary, #14233f);
  background: transparent;
  border-bottom-color: transparent;
}

:deep(.download-preview .arco-collapse-item-active > .arco-collapse-item-header) {
  border-bottom-color: var(--ag-line-soft);
}

:deep(.download-preview .arco-collapse-item-content) {
  padding: 0;
  color: inherit;
  background: transparent;
}

:deep(.download-preview .arco-collapse-item-content-box) {
  padding: 0;
}

.css-preview-title {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-8);
}

.css-preview-extra {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-8);
}

.guide-modal {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
}

.guide-modal-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

.guide-steps {
  display: flex;
  flex-direction: column;
  gap: var(--ag-space-8);
  margin: 0;
  padding: 0;
  list-style: none;
}

.guide-steps li {
  display: flex;
  align-items: flex-start;
  gap: var(--ag-space-8);
  padding: var(--ag-space-8) var(--ag-space-8);
  border-radius: 11px;
  background: var(--ag-panel);
}

.guide-steps li > span {
  flex: none;
  padding-top: var(--ag-space-4);
  color: var(--ag-action-blue, #3856cc);
  font-family: var(--ag-font-mono);
  font-size: var(--ag-size-small);
  font-weight: 700;
}

.guide-steps p {
  margin: 0;
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

@media (max-width: 1199px) {
  :deep(.download-hero > .arco-card-body) {
    gap: var(--ag-space-16);
  }
}

@media (max-width: 991px) {
  :deep(.download-hero > .arco-card-body) {
    grid-template-columns: 1fr;
  }

  .download-code-grid {
    grid-template-columns: 1fr;
  }

  :deep(.download-code-grid .download-code-wide) {
    grid-column: auto;
  }
}

@media (max-width: 767px) {
  :deep(.download-hero > .arco-card-body) {
    gap: var(--ag-space-8);
  }

  :deep(.download-file > .arco-card-body) {
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .resource-count {
    width: 100%;
    margin-left: 0;
  }

  :deep(.resource-search),
  :deep(.resource-filter),
  :deep(.resource-group-filter) {
    width: 100%;
  }
}

@media (max-width: 575px) {
  .download-actions :deep(.arco-btn) {
    width: 100%;
  }

  .integration-toolbar-label,
  :deep(.integration-select) {
    width: 100%;
  }

  :deep(.download-resource-card.arco-card > .arco-card-body) {
    padding: var(--ag-space-8) var(--ag-space-8) var(--ag-space-16);
  }
}
</style>
