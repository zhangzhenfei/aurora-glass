<script setup>
import { computed, nextTick, reactive, ref } from "vue";
import {
  ChevronDown,
  ClipboardCopy,
  Database,
  Layers,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Wand2,
} from "lucide-vue-next";
import PageHead from "../shared/PageHead.vue";
import { copyText, notify } from "../shared/ui.js";
import { useTheme } from "../shared/theme.js";

const { theme, setTheme } = useTheme();
const themeProxy = computed({
  get: () => theme.value,
  set: (value) => setTheme(value),
});

const formRef = ref(null);
const form = reactive({
  title: "Q4 内容增长复盘",
  category: "article",
  brief: "汇总渠道表现、拆解高转化主题，并给出下一季度内容排期建议。",
  dueDate: "2026-12-24",
  credits: 12,
  priority: "high",
  creativity: 60,
  channels: ["workspace", "email"],
  autoArchive: true,
  rating: 4.5,
});

const categoryOptions = [
  { label: "内容文章", value: "article" },
  { label: "社媒短帖", value: "social" },
  { label: "产品简报", value: "brief" },
  { label: "视觉脚本", value: "script" },
];

const formRules = {
  title: [
    { required: true, message: "请输入任务名称" },
    { minLength: 3, message: "任务名称至少 3 个字符" },
  ],
  category: [{ required: true, message: "请选择内容分组" }],
  brief: [{ required: true, message: "请填写任务目标" }],
};

const saved = ref(false);
const savedAt = ref("");
const savedTitle = ref("");
const modalOpen = ref(false);
const drawerOpen = ref(false);
const skeletonLoading = ref(true);
const progress = ref(68);
const activeTab = ref("feedback");
const demoPage = ref(2);

function snapshotForm() {
  return {
    title: "Q4 内容增长复盘",
    category: "article",
    brief: "汇总渠道表现、拆解高转化主题，并给出下一季度内容排期建议。",
    dueDate: "2026-12-24",
    credits: 12,
    priority: "high",
    creativity: 60,
    channels: ["workspace", "email"],
    autoArchive: true,
    rating: 4.5,
  };
}

async function handleSubmit() {
  if (!formRef.value) return;
  const errors = await formRef.value.validate();
  if (errors) {
    notify("请先修正表单中的错误，再创建任务", "danger");
    return;
  }
  onSubmitSuccess();
}

function onSubmitSuccess() {
  modalOpen.value = true;
}

function onSubmitFailed() {
  notify("请先修正表单中的错误，再创建任务", "danger");
}

function confirmCreate() {
  const digits = tasks.reduce((highest, item) => {
    const value = Number.parseInt(String(item.id).replace(/\D/g, ""), 10);
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 2048);
  const now = new Date();
  const updated = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const title = form.title.trim();
  tasks.unshift({
    id: `AR-${digits + 1}`,
    name: title,
    status: "进行中",
    progress: 0,
    owner: "我",
    updated,
  });
  modalOpen.value = false;
  saved.value = true;
  savedTitle.value = title;
  savedAt.value = new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
  notify(`已创建「${title}」并保留全部表单状态`, "success");
}

function resetForm() {
  Object.assign(form, snapshotForm());
  formRef.value?.clearValidate?.();
  saved.value = false;
  savedAt.value = "";
  savedTitle.value = "";
  notify("表单已恢复初始值，主题与页面状态保持不变", "info");
}

function runMessage(kind) {
  if (kind === "success") notify("保存成功，主题切换不会影响这条反馈", "success");
  else if (kind === "warning") notify("当前还有 2 个字段缺少校对", "warning");
  else notify("操作失败，请保留输入后重试", "danger");
}

async function handleDropdown(value) {
  if (value === "copy") {
    const ok = await copyText("AR-2048");
    notify(ok ? "已复制任务编号 AR-2048" : "复制失败，请手动选择编号", ok ? "success" : "danger");
    return;
  }
  if (value === "clear") clearFilters();
}

const tasks = reactive([
  { id: "AR-2048", name: "Q4 内容增长复盘", status: "进行中", progress: 72, owner: "林夏", updated: "12-21" },
  { id: "AR-2047", name: "新品发布视觉脚本", status: "待审核", progress: 90, owner: "周然", updated: "12-20" },
  { id: "AR-2046", name: "客户案例长图", status: "已完成", progress: 100, owner: "沈言", updated: "12-19" },
  { id: "AR-2045", name: "年度趋势演讲提纲", status: "进行中", progress: 46, owner: "林夏", updated: "12-18" },
  { id: "AR-2044", name: "社媒一月排期", status: "待审核", progress: 64, owner: "许川", updated: "12-17" },
  { id: "AR-2043", name: "品牌语气校准清单", status: "已完成", progress: 100, owner: "周然", updated: "12-16" },
  { id: "AR-2042", name: "产品功能对比图", status: "进行中", progress: 35, owner: "沈言", updated: "12-15" },
  { id: "AR-2041", name: "年终复盘专题页", status: "待审核", progress: 82, owner: "许川", updated: "12-14" },
]);

const selectedKeys = ref(["AR-2048", "AR-2045"]);
const tableSearch = ref("");
const tableStatus = ref("");
const sortKey = ref("");
const sortDirection = ref("");
const page = ref(1);
const pageSize = ref(4);

const tableColumns = computed(() => [
  { title: "编号", dataIndex: "id", slotName: "id", width: 104 },
  { title: "任务", dataIndex: "name", width: 196, ellipsis: true, tooltip: true },
  { title: "状态", dataIndex: "status", slotName: "status", width: 96 },
  {
    title: "进度",
    dataIndex: "progress",
    slotName: "progress",
    width: 132,
    sortable: {
      sortDirections: ["ascend", "descend"],
      sorter: true,
      sortOrder: sortKey.value === "progress" ? sortDirection.value : "",
    },
  },
  { title: "负责人", dataIndex: "owner", width: 86 },
  {
    title: "更新",
    dataIndex: "updated",
    width: 86,
    sortable: {
      sortDirections: ["ascend", "descend"],
      sorter: true,
      sortOrder: sortKey.value === "updated" ? sortDirection.value : "",
    },
  },
]);

const filteredRows = computed(() => {
  const keyword = tableSearch.value.trim().toLowerCase();
  return tasks.filter((item) => {
    const matchesKeyword = !keyword || `${item.id} ${item.name} ${item.owner}`.toLowerCase().includes(keyword);
    const matchesStatus = !tableStatus.value || item.status === tableStatus.value;
    return matchesKeyword && matchesStatus;
  });
});

const sortedRows = computed(() => {
  if (!sortKey.value || !sortDirection.value) return filteredRows.value;
  const factor = sortDirection.value === "ascend" ? 1 : -1;
  return [...filteredRows.value].sort((left, right) => {
    const a = left[sortKey.value];
    const b = right[sortKey.value];
    if (typeof a === "number" && typeof b === "number") return (a - b) * factor;
    return String(a).localeCompare(String(b), "zh-CN") * factor;
  });
});

const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return sortedRows.value.slice(start, start + pageSize.value);
});

function resetTablePage() {
  page.value = 1;
}

function onSorterChange(dataIndex, direction) {
  sortKey.value = direction ? dataIndex : "";
  sortDirection.value = direction || "";
  resetTablePage();
}

function clearFilters() {
  tableSearch.value = "";
  tableStatus.value = "";
  sortKey.value = "";
  sortDirection.value = "";
  page.value = 1;
}

const tablePanelRef = ref(null);

function showDemoTasks() {
  clearFilters();
  nextTick(() => {
    tablePanelRef.value?.scrollIntoView({ block: "start" });
  });
}

function statusColor(status) {
  if (status === "已完成") return "green";
  if (status === "待审核") return "orange";
  return "arcoblue";
}

const mappingColumns = [
  { title: "Arco 变量或选择器", dataIndex: "arco", slotName: "arco", width: 220 },
  { title: "Aurora Glass 取值", dataIndex: "aurora", slotName: "aurora" },
  { title: "作用范围", dataIndex: "scope", width: 180 },
];

const mappingRows = [
  { id: "primary", arco: "--primary-6", aurora: "rgb(56,86,204) · #3856CC", scope: "主操作、焦点、选中态" },
  { id: "primaryHover", arco: "--primary-5", aurora: "rgb(113,138,239)", scope: "悬停与进度" },
  { id: "surface", arco: ".arco-modal", aurora: "var(--ag-g4-fill)", scope: "弹层、下拉、日期面板" },
  { id: "input", arco: ".arco-input-wrapper", aurora: "var(--ag-g3-fill)", scope: "输入与选择控件" },
  { id: "card", arco: ".arco-card", aurora: "var(--ag-g2-fill)", scope: "内容卡片" },
  { id: "table", arco: ".arco-table-td", aurora: "var(--ag-panel)", scope: "表格阅读底" },
  { id: "fill", arco: "--color-fill-2", aurora: "var(--ag-bg-hover)", scope: "悬停底色" },
  { id: "text", arco: "--color-text-1", aurora: "var(--ag-text-body)", scope: "正文、表单标签与输入内容" },
  { id: "text2", arco: "--color-text-2", aurora: "var(--ag-text-secondary)", scope: "说明与帮助" },
  { id: "text3", arco: "--color-text-3", aurora: "var(--ag-text-muted)", scope: "元数据与占位" },
  { id: "border", arco: "--color-border-1", aurora: "var(--ag-border-soft)", scope: "边界、表格分隔线" },
  { id: "danger", arco: "--danger-6", aurora: "rgb(172,34,71) · #AC2247", scope: "错误、危险操作" },
  { id: "success", arco: "--success-6", aurora: "rgb(8,99,76) · #08634C", scope: "成功、完成态" },
  { id: "warning", arco: "--warning-6", aurora: "rgb(134,68,0) · #864400", scope: "警告与待处理" },
  { id: "radius", arco: ".arco-card", aurora: "var(--ag-g2-radius)", scope: "卡片圆角" },
  { id: "mask", arco: "--color-mask-bg", aurora: "var(--ag-overlay-scrim)", scope: "对话框与抽屉遮罩" },
];

const integrationCode = [
  'import "@arco-design/web-vue/dist/arco.css";',
  'import "./aurora-glass.css";',
  'import "./aurora-arco.css";',
  '',
  "// 默认启用 Aurora；切回原生时改为 native 或移除属性",
  'document.documentElement.dataset.theme = "aurora";',
  "",
  "// 深色模式：只修改 body 属性，不重建应用",
  'document.body.setAttribute("arco-theme", "dark");',
  "// 恢复浅色模式：移除属性",
  'document.body.removeAttribute("arco-theme");',
].join("\n");

async function copyValue(value, label) {
  const ok = await copyText(value);
  notify(ok ? `已复制 ${label}` : "复制失败，请手动选择文本", ok ? "success" : "danger");
}

async function copyMapping(row) {
  await copyValue(`${row.arco}: ${row.aurora};`, row.arco);
}
</script>

<template>
  <div class="page-stack arco-lab">
    <PageHead
      title="Arco 实验台"
      description="在右上角切换配色，对比 Arco 原生与极光玻璃的表单、表格和浮层。"
    />

    <div class="lab-main-grid">
      <section class="lab-panel g-card" aria-label="Arco 表单实验">
        <div class="lab-panel-head">
          <div>
            <span class="lab-kicker">FORM · VALIDATION</span>
            <h2>表单与选择控件</h2>
          </div>
        </div>

        <a-form
          ref="formRef"
          :model="form"
          :rules="formRules"
          layout="vertical"
          scroll-to-first-error
          class="lab-form"
          @submit-success="onSubmitSuccess"
          @submit-failed="onSubmitFailed"
        >
          <div class="lab-form-row lab-form-row-2">
            <a-form-item field="title" label="任务名称" required>
              <a-input v-model="form.title" allow-clear placeholder="输入至少 3 个字符" />
            </a-form-item>
            <a-form-item field="category" label="内容分组" required>
              <a-select
                v-model="form.category"
                :options="categoryOptions"
                allow-search
                allow-clear
                placeholder="选择内容分组"
              />
            </a-form-item>
          </div>

          <a-form-item field="brief" label="任务目标" required>
            <a-textarea
              v-model="form.brief"
              :max-length="120"
              show-word-limit
              :auto-size="{ minRows: 3, maxRows: 5 }"
              placeholder="说明目标、受众与输出格式"
            />
          </a-form-item>

          <div class="lab-form-row lab-form-row-3">
            <a-form-item field="dueDate" label="交付日期">
              <a-date-picker v-model="form.dueDate" value-format="YYYY-MM-DD" style="width: 100%" />
            </a-form-item>
            <a-form-item field="credits" label="生成份数">
              <a-input-number v-model="form.credits" :min="1" :max="30" style="width: 100%" />
            </a-form-item>
            <a-form-item field="priority" label="优先级">
              <a-select v-model="form.priority" style="width: 100%">
                <a-option value="low">低</a-option>
                <a-option value="normal">普通</a-option>
                <a-option value="high">高</a-option>
              </a-select>
            </a-form-item>
          </div>

          <a-form-item field="creativity" label="创意强度">
            <div class="lab-slider-row">
              <a-slider v-model="form.creativity" :min="0" :max="100" :step="5" />
              <a-tag size="large">{{ form.creativity }}%</a-tag>
            </div>
          </a-form-item>

          <a-form-item field="channels" label="通知渠道">
            <a-checkbox-group v-model="form.channels" direction="horizontal">
              <a-checkbox value="workspace">工作台</a-checkbox>
              <a-checkbox value="email">邮箱</a-checkbox>
              <a-checkbox value="im">即时消息</a-checkbox>
            </a-checkbox-group>
          </a-form-item>

          <div class="lab-inline-controls">
            <div class="lab-inline-item">
              <span>完成后自动归档</span>
              <a-switch v-model="form.autoArchive" />
            </div>
            <div class="lab-inline-item">
              <span>方案置信度</span>
              <a-rate v-model="form.rating" allow-half />
            </div>
          </div>

          <a-alert v-if="saved" type="success" show-icon>
            已于 {{ savedAt }} 创建任务「{{ savedTitle }}」。主题、分页和表格勾选状态均未丢失。
          </a-alert>

          <div class="lab-actions">
            <a-button type="primary" html-type="submit">
              <template #icon><Wand2 :size="15" /></template>校验并创建任务
            </a-button>
            <a-button @click="resetForm">
              <template #icon><RefreshCw :size="15" /></template>重置表单
            </a-button>
            <a-button type="text" @click="drawerOpen = true">
              <template #icon><PanelLeftOpen :size="15" /></template>打开抽屉
            </a-button>
          </div>
        </a-form>
      </section>

      <section ref="tablePanelRef" class="lab-panel g-card ag-solid" aria-label="Arco 表格实验">
        <div class="lab-panel-head">
          <div>
            <span class="lab-kicker">TABLE · SORT · PAGINATION</span>
            <h2>真实数据表格</h2>
          </div>
          <a-tag>{{ filteredRows.length }} 条结果</a-tag>
        </div>

        <div class="lab-table-toolbar">
          <a-input
            v-model="tableSearch"
            allow-clear
            placeholder="搜索编号、任务或负责人"
            aria-label="搜索表格"
            @input="resetTablePage"
          >
            <template #prefix><Search :size="14" /></template>
          </a-input>
          <a-select
            v-model="tableStatus"
            allow-clear
            placeholder="全部状态"
            aria-label="按状态筛选"
            @change="resetTablePage"
          >
            <a-option value="进行中">进行中</a-option>
            <a-option value="待审核">待审核</a-option>
            <a-option value="已完成">已完成</a-option>
          </a-select>
          <a-button @click="clearFilters">清空</a-button>
        </div>

        <div class="lab-table-wrap">
          <a-table
            v-model:selected-keys="selectedKeys"
            :columns="tableColumns"
            :data="pagedRows"
            :row-selection="{ type: 'checkbox' }"
            :pagination="false"
            :scroll="{ x: 760 }"
            row-key="id"
            size="small"
            @sorter-change="onSorterChange"
          >
            <template #id="{ record }">
              <span class="lab-id-cell">{{ record.id }}</span>
            </template>
            <template #status="{ record }">
              <a-tag :color="statusColor(record.status)" size="large">{{ record.status }}</a-tag>
            </template>
            <template #progress="{ record }">
              <div class="lab-progress-cell">
                <a-progress :percent="record.progress / 100" :show-text="false" size="small" />
                <span>{{ record.progress }}%</span>
              </div>
            </template>
            <template #empty>
              <a-empty description="没有符合条件的任务" />
            </template>
          </a-table>
        </div>

        <div class="lab-table-foot">
          <span>已选 {{ selectedKeys.length }} 项 · 排序键 {{ sortKey || "默认" }}</span>
          <a-pagination
            v-model:current="page"
            v-model:page-size="pageSize"
            :total="sortedRows.length"
            :page-size-options="[4, 6]"
            show-page-size
            show-total
            size="small"
            @page-size-change="resetTablePage"
          />
        </div>
      </section>
    </div>

    <section class="lab-gallery g-card" aria-label="组件全景与主题映射">
      <div class="lab-panel-head">
        <div>
          <span class="lab-kicker">FEEDBACK · OVERLAY · TOKENS</span>
          <h2>反馈、浮层与 Token 映射</h2>
        </div>
      </div>

      <a-tabs v-model:active-key="activeTab" type="rounded">
        <a-tab-pane key="feedback" title="反馈与浮层">
          <div class="lab-gallery-grid">
            <article class="lab-specimen">
              <div class="lab-specimen-head">
                <strong>Progress & Slider</strong>
                <span>{{ progress }}%</span>
              </div>
              <a-slider v-model="progress" :min="0" :max="100" :step="4" />
              <a-progress :percent="progress / 100" />
              <div class="lab-circle-row">
                <a-progress type="circle" :percent="progress / 100" size="medium" :width="72" />
                <div>
                  <strong>圆形进度</strong>
                  <p>轨道、填充和文字都来自同一组语义变量。</p>
                </div>
              </div>
            </article>

            <article class="lab-specimen">
              <div class="lab-specimen-head"><strong>Alert 状态</strong></div>
              <div class="lab-alert-stack">
                <a-alert type="info" show-icon>信息提示保持足够文字对比度。</a-alert>
                <a-alert type="success" show-icon>已保存并同步到任务列表。</a-alert>
                <a-alert type="warning" show-icon>还有两个字段等待人工确认。</a-alert>
                <a-alert type="error" show-icon>提交失败，输入已保留，可修正后重试。</a-alert>
              </div>
            </article>

            <article class="lab-specimen">
              <div class="lab-specimen-head"><strong>浮层与消息</strong></div>
              <div class="lab-actions">
                <a-button type="primary" @click="handleSubmit">校验并打开 Modal</a-button>
                <a-button @click="drawerOpen = true">打开 Drawer</a-button>
                <a-button @click="runMessage('success')">成功消息</a-button>
                <a-button type="primary" status="danger" @click="runMessage('danger')">失败消息</a-button>
              </div>
              <div class="lab-actions">
                <a-tooltip content="Tooltip 同样使用极光主题变量">
                  <a-button>Tooltip</a-button>
                </a-tooltip>
                <a-popover title="Popover 浮层">
                  <template #content>
                    <p class="lab-popover-copy">浮层背景、描边、阴影与箭头都随主题切换，不会残留原生蓝色选中态。</p>
                  </template>
                  <a-button>Popover</a-button>
                </a-popover>
                <a-dropdown trigger="click" @select="handleDropdown">
                  <a-button>
                    <span class="lab-btn-label">更多操作 <ChevronDown :size="14" /></span>
                  </a-button>
                  <template #content>
                    <a-doption value="copy">复制任务编号</a-doption>
                    <a-doption value="clear">清空表格筛选</a-doption>
                  </template>
                </a-dropdown>
              </div>
            </article>

            <article class="lab-specimen">
              <div class="lab-specimen-head">
                <strong>Skeleton & Empty</strong>
                <a-switch v-model="skeletonLoading" size="small" />
              </div>
              <a-skeleton v-if="skeletonLoading" animation>
                <a-skeleton-line :rows="3" :widths="['82%', '100%', '58%']" />
              </a-skeleton>
              <div v-else class="lab-skeleton-ready">
                <span class="icon-bubble"><Database :size="17" /></span>
                <div>
                  <strong>数据已加载</strong>
                  <p>切换主题或骨架开关不触发整页闪烁，减少动态时保留静态占位。</p>
                </div>
              </div>
            </article>
          </div>
        </a-tab-pane>

        <a-tab-pane key="navigation" title="导航与展示">
          <div class="lab-gallery-grid">
            <article class="lab-specimen">
              <div class="lab-specimen-head"><strong>Breadcrumb</strong></div>
              <a-breadcrumb>
                <a-breadcrumb-item>工作台</a-breadcrumb-item>
                <a-breadcrumb-item>内容中心</a-breadcrumb-item>
                <a-breadcrumb-item>任务详情</a-breadcrumb-item>
              </a-breadcrumb>
              <div class="lab-tag-row">
                <a-tag color="arcoblue">进行中</a-tag>
                <a-tag color="green">已完成</a-tag>
                <a-tag color="orange">待审核</a-tag>
                <a-tag color="red">高风险</a-tag>
                <a-tag>默认标签</a-tag>
              </div>
            </article>

            <article class="lab-specimen">
              <div class="lab-specimen-head"><strong>Steps</strong></div>
              <a-steps :current="2" small>
                <a-step title="填写目标" description="校验提示词与参数" />
                <a-step title="生成方案" description="进度与可取消状态" />
                <a-step title="确认结果" description="保留原文与来源" />
                <a-step title="发布" description="检查权限与冲突" />
              </a-steps>
            </article>

            <article class="lab-specimen">
              <div class="lab-specimen-head"><strong>Pagination</strong></div>
              <a-pagination v-model:current="demoPage" :total="86" :page-size="10" size="small" show-total show-jumper />
              <p class="lab-inline-note">当前页 {{ demoPage }}。切主题不改变页码；只有输入条件变化才回到第一页。</p>
            </article>

            <article class="lab-specimen">
              <div class="lab-specimen-head"><strong>Empty</strong></div>
              <a-empty description="还没有生成记录，先输入一个目标开始创作。" />
              <a-button size="small" @click="showDemoTasks">显示全部演示任务</a-button>
            </article>
          </div>
        </a-tab-pane>

        <a-tab-pane key="tokens" title="Token 映射">
          <div class="lab-token-layout">
            <div class="lab-token-note">
              <span class="lab-kicker"><Layers :size="14" /> CSS VARIABLE BRIDGE</span>
              <h3>只改语义层，不复制组件实现</h3>
              <p>原生 Arco 的 DOM、键盘和状态机保持不变。主题文件把 Arco 的 RGB 色阶、背景、填充、文字、边框与圆角变量映射到 Aurora Glass，再补少量选择器覆盖主操作渐变、玻璃弹层与焦点。</p>
              <div class="lab-code-preview ag-solid">
                <pre><code>{{ integrationCode }}</code></pre>
                <a-button size="small" @click="copyValue(integrationCode, '接入代码')">
                  <template #icon><ClipboardCopy :size="14" /></template>复制接入代码
                </a-button>
              </div>
            </div>
            <div class="lab-token-table ag-solid">
              <a-table
                :columns="mappingColumns"
                :data="mappingRows"
                :pagination="false"
                :scroll="{ x: 560 }"
                row-key="id"
                size="small"
              >
                <template #arco="{ record }">
                  <code>{{ record.arco }}</code>
                </template>
                <template #aurora="{ record }">
                  <code>{{ record.aurora }}</code>
                </template>
              </a-table>
            </div>
          </div>
        </a-tab-pane>
      </a-tabs>
    </section>

    <a-modal
      v-model:visible="modalOpen"
      title="确认创建生成任务"
      modal-class="lab-modal"
      :modal-style="{ maxWidth: 'calc(100vw - 32px)' }"
    >
      <div class="lab-modal-summary">
        <div class="lab-overlay-theme">
          <span>弹层打开时原地换肤</span>
          <a-radio-group v-model="themeProxy" type="button" size="small">
            <a-radio value="native">Native</a-radio>
            <a-radio value="aurora">Aurora</a-radio>
          </a-radio-group>
        </div>
        <p>将按下面的配置创建一个本地演示任务，不会调用外部 AI 服务。</p>
        <dl>
          <div><dt>任务名称</dt><dd>{{ form.title }}</dd></div>
          <div><dt>内容分组</dt><dd>{{ categoryOptions.find((item) => item.value === form.category)?.label || "未选择" }}</dd></div>
          <div><dt>交付日期</dt><dd>{{ form.dueDate || "未设置" }}</dd></div>
          <div><dt>生成配置</dt><dd>{{ form.credits }} 份 · 创意 {{ form.creativity }}% · 置信度 {{ form.rating }}</dd></div>
        </dl>
      </div>
      <template #footer>
        <a-button data-autofocus @click="modalOpen = false">再检查一下</a-button>
        <a-button type="primary" @click="confirmCreate">确认创建</a-button>
      </template>
    </a-modal>

    <a-drawer
      v-model:visible="drawerOpen"
      title="参数检查"
      :width="380"
      ok-text="返回表单"
      :drawer-style="{ maxWidth: 'calc(100vw - 16px)' }"
      @ok="drawerOpen = false"
    >
      <div class="lab-drawer-body">
        <div class="lab-overlay-theme">
          <span>抽屉打开时原地换肤</span>
          <a-radio-group v-model="themeProxy" type="button" size="small">
            <a-radio value="native">Native</a-radio>
            <a-radio value="aurora">Aurora</a-radio>
          </a-radio-group>
        </div>
        <a-alert type="info" show-icon>抽屉内容通过 Teleport 挂到 body，主题选择器依然覆盖。</a-alert>
        <dl class="lab-drawer-list">
          <div><dt>主题</dt><dd><code>{{ theme }}</code></dd></div>
          <div><dt>任务名称</dt><dd>{{ form.title }}</dd></div>
          <div><dt>通知渠道</dt><dd>{{ form.channels.join("、") || "未选择" }}</dd></div>
          <div><dt>自动归档</dt><dd>{{ form.autoArchive ? "开启" : "关闭" }}</dd></div>
          <div><dt>表格已选</dt><dd>{{ selectedKeys.join("、") || "无" }}</dd></div>
        </dl>
      </div>
    </a-drawer>
  </div>
</template>

<style scoped>
.arco-lab {
  min-width: 0;
}

.lab-panel-head h2 {
  margin: var(--ag-space-4) 0 0;
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-section);
  line-height: 1.4;
}

.lab-token-note code {
  padding: var(--ag-space-4) var(--ag-space-4);
  border-radius: 6px;
  background: rgba(56, 86, 204, 0.08);
  color: var(--ag-action-blue, #3856cc);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.lab-kicker {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-4);
  color: var(--ag-action-blue, #3856cc);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  font-weight: 700;
  letter-spacing: 0.06em;
}

.lab-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
  gap: var(--ag-space-24);
  align-items: start;
}

.lab-panel,
.lab-gallery {
  min-width: 0;
  padding: var(--ag-space-24);
}

.lab-panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ag-space-8);
  margin-bottom: var(--ag-space-16);
}

.lab-form-row {
  display: grid;
  column-gap: var(--ag-space-16);
}

.lab-form-row-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.lab-form-row-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.lab-slider-row {
  display: flex;
  align-items: center;
  gap: var(--ag-space-8);
  width: 100%;
}

.lab-slider-row :deep(.arco-slider) {
  flex: 1;
  min-width: 0;
}

.lab-inline-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ag-space-8) var(--ag-space-16);
  margin-bottom: var(--ag-space-16);
}

.lab-inline-item {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-8);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
}

.lab-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ag-space-8);
  margin-top: var(--ag-space-8);
}

.lab-btn-label {
  display: inline-flex;
  align-items: center;
  gap: var(--ag-space-4);
}

.lab-table-toolbar {
  display: grid;
  grid-template-columns: minmax(150px, 1fr) 126px auto;
  gap: var(--ag-space-8);
  margin-bottom: var(--ag-space-16);
}

.lab-table-wrap {
  max-width: 100%;
  overflow: hidden;
  border-radius: 14px;
}

.lab-progress-cell {
  display: flex;
  align-items: center;
  gap: var(--ag-space-8);
  min-width: 100px;
}

.lab-progress-cell :deep(.arco-progress) {
  flex: 1;
  min-width: 46px;
}

.lab-progress-cell span {
  width: 34px;
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.lab-id-cell {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.lab-table-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  margin-top: var(--ag-space-16);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
}

.lab-table-foot :deep(.arco-pagination),
.lab-specimen :deep(.arco-pagination) {
  max-width: 100%;
  flex-wrap: wrap;
  row-gap: var(--ag-space-8);
}

.lab-specimen :deep(.arco-pagination-list) {
  flex-wrap: wrap;
  row-gap: var(--ag-space-4);
}

.lab-gallery-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ag-space-16);
  padding-top: var(--ag-space-8);
}

.lab-specimen {
  min-width: 0;
  padding: var(--ag-space-16);
  border-radius: 16px;
}

.lab-specimen-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8);
  margin-bottom: var(--ag-space-16);
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-subheading);
}

.lab-specimen-head > span {
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  font-variant-numeric: tabular-nums;
}

.lab-circle-row,
.lab-skeleton-ready {
  display: flex;
  align-items: center;
  gap: var(--ag-space-8);
  margin-top: var(--ag-space-16);
}

.lab-circle-row p,
.lab-skeleton-ready p,
.lab-inline-note,
.lab-popover-copy {
  margin: var(--ag-space-4) 0 0;
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

.lab-alert-stack {
  display: grid;
  gap: var(--ag-space-8);
}

.lab-tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ag-space-8);
  margin-top: var(--ag-space-16);
}

.lab-token-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: var(--ag-space-24);
  padding-top: var(--ag-space-8);
}

.lab-token-note h3 {
  margin: var(--ag-space-8) 0 var(--ag-space-8);
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-subheading);
}

.lab-token-note p {
  margin: 0 0 var(--ag-space-16);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
  line-height: 1.5715;
}

.lab-code-preview {
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid var(--ag-line-soft);
}

.lab-code-preview pre {
  margin: 0;
  padding: var(--ag-space-16);
  overflow-x: auto;
  color: var(--ag-text-body);
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
}

.lab-code-preview :deep(.arco-btn) {
  margin: 0 var(--ag-space-16) var(--ag-space-16);
}

.lab-token-table {
  min-width: 0;
  overflow: hidden;
  border-radius: 14px;
}

.lab-token-table code {
  font-size: var(--ag-size-body);
  line-height: var(--ag-leading-body);
  white-space: nowrap;
}

.lab-modal-summary p {
  margin: 0 0 var(--ag-space-8);
  color: var(--ag-text-secondary, #4b5873);
}

.lab-overlay-theme {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ag-space-8) var(--ag-space-8);
  margin-bottom: var(--ag-space-8);
  padding: var(--ag-space-8) var(--ag-space-8);
  border-radius: 12px;
  background: rgba(56, 86, 204, 0.06);
  color: var(--ag-text-secondary, #4b5873);
  font-size: var(--ag-size-body);
}

.lab-modal-summary dl,
.lab-drawer-list {
  display: grid;
  gap: var(--ag-space-8);
  margin: 0;
}

.lab-modal-summary dl > div,
.lab-drawer-list > div {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  gap: var(--ag-space-8);
  padding: var(--ag-space-8) var(--ag-space-8);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.52);
}

.lab-modal-summary dt,
.lab-drawer-list dt {
  color: var(--ag-text-secondary);
  line-height: var(--ag-leading-body);
  font-size: var(--ag-size-body);
}

.lab-modal-summary dd,
.lab-drawer-list dd {
  margin: 0;
  font-weight: 500;
  line-height: var(--ag-leading-body);
  color: var(--ag-text-primary, #14233f);
  font-size: var(--ag-size-body);
  word-break: break-word;
}

.lab-drawer-body {
  display: grid;
  gap: var(--ag-space-16);
}

@media (max-width: 1199px) {
  .lab-main-grid {
    grid-template-columns: 1fr;
  }

  .lab-token-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 767px) {
  .lab-panel,
  .lab-gallery {
    padding: var(--ag-space-16);
  }

  .lab-form-row-2,
  .lab-form-row-3,
  .lab-gallery-grid {
    grid-template-columns: 1fr;
  }

  .lab-table-toolbar {
    grid-template-columns: minmax(0, 1fr) 118px;
  }

  .lab-table-toolbar > :last-child {
    grid-column: 1 / -1;
    justify-self: start;
  }

  .lab-table-foot {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 575px) {
  .lab-panel-head {
    flex-wrap: wrap;
  }

}
</style>
