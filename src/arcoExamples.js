const PACKAGE_NAME = "@arco-design/web-vue";

function defineExample(name, template, script, notes, themeVars) {
  return {
    name,
    package: PACKAGE_NAME,
    template,
    script,
    notes,
    themeVars,
  };
}

export const arcoExamples = {
  button: defineExample(
    "按钮",
    `<template>
  <div class="button-row">
    <a-button type="primary" :loading="saving" @click="save">生成方案</a-button>
    <a-button type="secondary" @click="preview = !preview">查看示例</a-button>
    <a-button type="primary" status="danger" disabled>删除草稿</a-button>
  </div>
  <p v-if="preview">次按钮用于预览，危险操作仅对应删除。</p>
</template>`,
    `<script setup>
import { ref } from 'vue'

const saving = ref(false)
const preview = ref(false)

function save() {
  saving.value = true
  window.setTimeout(() => {
    saving.value = false
  }, 900)
}
</script>`,
    "type 控制主、次、文字与描边样式，status=\"danger\" 仅用于破坏性操作。加载时保留按钮名称并标记 aria-busy。深色主按钮各状态均无投影，键盘聚焦时保留可见轮廓。",
    [".arco-btn-primary", ".arco-btn-secondary", ".arco-btn-primary.arco-btn-status-danger", ".arco-btn-disabled", "--primary-6"],
  ),
  input: defineExample(
    "输入框",
    `<template>
  <div class="field-block">
    <label class="ag-label" for="demo-email">工作邮箱</label>
    <a-input
      v-model="email"
      size="large"
      allow-clear
      placeholder="name@studio.design"
      :error="Boolean(error)"
      :input-attrs="inputAttrs"
      @blur="validate"
    />
    <p id="demo-email-help" :class="error ? 'ag-error' : 'ag-help'" :role="error ? 'alert' : undefined">
      {{ error || '用于接收生成结果与导出通知' }}
    </p>
  </div>
</template>`,
    `<script setup>
import { computed, ref } from 'vue'

const email = ref('')
const error = ref('')
const inputAttrs = computed(() => ({
  id: 'demo-email',
  type: 'email',
  autocomplete: 'email',
  'aria-invalid': Boolean(error.value),
  'aria-describedby': 'demo-email-help',
}))

function validate() {
  error.value = /^\\S+@\\S+\\.\\S+$/.test(email.value)
    ? ''
    : '邮箱格式不完整，请检查 @ 后的域名'
}
</script>`,
    "使用 v-model 绑定值，input-attrs 将 id、type 与 aria 属性传给真实 input。聚焦时只显示外层的一条边框，不叠加光圈。error 为真时保留错误色，并说明修复方式。",
    [".arco-input-wrapper", ".arco-input-wrapper.arco-input-focus", ".arco-input-wrapper.arco-input-error", ".arco-input-wrapper.arco-input-disabled", "--color-text-1"],
  ),
  textarea: defineExample(
    "多行文本",
    `<template>
  <div class="field-block">
    <label class="ag-label" for="demo-prompt">提示词</label>
    <a-textarea
      v-model="prompt"
      :max-length="120"
      show-word-limit
      auto-size
      placeholder="写明目标、材料与输出格式"
      :textarea-attrs="{ id: 'demo-prompt', 'aria-describedby': 'demo-prompt-help' }"
    />
    <p class="ag-help" id="demo-prompt-help">最多 120 字，字数接近上限时保留清晰提示。</p>
  </div>
</template>`,
    `<script setup>
import { ref } from 'vue'

const prompt = ref('总结本周客户反馈，并列出三项可执行的改进。')
</script>`,
    "max-length 与 show-word-limit 共同呈现字数限制，auto-size 让多行输入随内容增长；长提示词不要压缩进单行输入框。",
    [".arco-textarea-wrapper", ".arco-textarea-wrapper.arco-textarea-focus", ".arco-textarea-wrapper.arco-textarea-error", ".arco-textarea-wrapper.arco-textarea-disabled", "--color-text-1"],
  ),
  select: defineExample(
    "选择框",
    `<template>
  <div class="field-block">
    <label class="ag-label" id="demo-style-label">视觉风格</label>
    <a-select
      v-model="style"
      size="large"
      allow-clear
      placeholder="请选择风格"
      :options="options"
      :aria-labelledby="'demo-style-label'"
    />
  </div>
</template>`,
    `<script setup>
import { ref } from 'vue'

const style = ref('glass')
const options = [
  { value: 'glass', label: '玻璃拟态' },
  { value: 'minimal', label: '极简线条' },
  { value: 'tech', label: '科技仪表' },
]
</script>`,
    "options 以 value/label 驱动选项，键盘可使用方向键切换、Enter 确认；列表弹层跟随 popup 主题，需要保持可搜索和空状态语义。",
    [".arco-select-view-single", ".arco-select-view-single.arco-select-view-focus", ".arco-select-dropdown", ".arco-select-dropdown .arco-select-option-selected", "--border-radius-medium"],
  ),
  radio: defineExample(
    "单选组",
    `<template>
  <a-radio-group v-model="density" direction="vertical" aria-label="内容密度">
    <a-radio value="relaxed">舒展 · 正文 22px 行高</a-radio>
    <a-radio value="balanced">均衡 · 正文 20px 行高</a-radio>
    <a-radio value="compact">紧凑 · 正文 18px 行高</a-radio>
  </a-radio-group>
</template>`,
    `<script setup>
import { ref } from 'vue'

const density = ref('balanced')
</script>`,
    "单选组只绑定一个响应式值，组内选项互斥；type=\"button\" 可切换为分段样式，方向键在组内移动并自动选中。",
    [".arco-radio-group-button", ".arco-radio-button.arco-radio-checked", ".arco-radio-icon", ".arco-radio-checked .arco-radio-icon"],
  ),
  checkbox: defineExample(
    "复选框",
    `<template>
  <div class="check-list">
    <a-checkbox :model-value="all" :indeterminate="some" @change="setAll">全部启用</a-checkbox>
    <a-checkbox v-model="blur">背景模糊</a-checkbox>
    <a-checkbox v-model="highlight">顶部高光</a-checkbox>
    <a-checkbox v-model="shadow">蓝紫柔影</a-checkbox>
  </div>
</template>`,
    `<script setup>
import { computed, ref } from 'vue'

const blur = ref(true)
const highlight = ref(true)
const shadow = ref(false)
const all = computed(() => blur.value && highlight.value && shadow.value)
const some = computed(() => {
  const count = [blur.value, highlight.value, shadow.value].filter(Boolean).length
  return count > 0 && count < 3
})

function setAll(checked) {
  blur.value = checked
  highlight.value = checked
  shadow.value = checked
}
</script>`,
    "多个独立选项使用复选框。未选时保留清晰边界，部分选中用 indeterminate 显示横线，全选显示勾。暗色选中时不加投影，键盘焦点仍需清晰可见。",
    [".arco-checkbox-icon", ".arco-checkbox-checked .arco-checkbox-icon", ".arco-checkbox-indeterminate .arco-checkbox-icon"],
  ),
  switch: defineExample(
    "开关",
    `<template>
  <div class="switch-list">
    <a-switch v-model="highlight" aria-label="顶部高光" />
    <a-switch v-model="shadow" aria-label="蓝紫柔影" />
    <a-switch
      :model-value="saving"
      :loading="saving"
      :disabled="saving"
      aria-label="保存中状态"
      @change="startSaving"
    />
  </div>
</template>`,
    `<script setup>
import { ref } from 'vue'

const highlight = ref(true)
const shadow = ref(true)
const saving = ref(false)

function startSaving(checked) {
  if (!checked || saving.value) return
  saving.value = true
  window.setTimeout(() => {
    saving.value = false
  }, 900)
}
</script>`,
    "开关对应立即生效的二元设置；异步提交时使用 loading 与 disabled 防止重复切换，完成后释放状态。",
    [".arco-switch", ".arco-switch-checked", ".arco-switch-handle"],
  ),
  slider: defineExample(
    "滑块",
    `<template>
  <div class="slider-row">
    <label class="ag-label" id="demo-blur-label">背景模糊强度</label>
    <a-slider
      v-model="blur"
      :min="0"
      :max="64"
      :step="1"
      :format-tooltip="formatTooltip"
      :aria-labelledby="'demo-blur-label'"
    />
    <output class="ag-value">{{ blur }}px</output>
  </div>
</template>`,
    `<script setup>
import { ref } from 'vue'

const blur = ref(24)

function formatTooltip(value) {
  return value + 'px'
}
</script>`,
    "滑块使用 min、max、step 约束范围，format-tooltip 同步单位；演示中调节只影响当前预览，不写回标准变量。",
    [".arco-slider-track::before", ".arco-slider-bar", ".arco-slider-btn"],
  ),
  tabs: defineExample(
    "标签页",
    `<template>
  <a-tabs v-model:active-key="active" lazy-load aria-label="材质信息">
    <a-tab-pane key="overview" title="概览">G2 内容面板用于生成区与设置卡片。</a-tab-pane>
    <a-tab-pane key="material" title="材质">G1 外壳 · G2 面板 · G3 操作 · G4 浮层。</a-tab-pane>
    <a-tab-pane key="tokens" title="变量">推荐引用 --ag-g2-fill 与 --ag-g2-blur。</a-tab-pane>
  </a-tabs>
</template>`,
    `<script setup>
import { ref } from 'vue'

const active = ref('overview')
</script>`,
    "a-tabs 通过 active-key 管理面板，lazy-load 延迟挂载未访问内容；宿主还应补齐 tablist/tab/tabpanel 关系及 ← → Home End 键盘切换。",
    [".arco-tabs-tab", ".arco-tabs-tab-active", ".arco-tabs-nav-ink"],
  ),
  breadcrumb: defineExample(
    "面包屑",
    `<template>
  <nav aria-label="当前位置">
    <a-breadcrumb>
      <a-breadcrumb-item v-for="(item, index) in trail.slice(0, depth)" :key="item.id">
        <a-button
          v-if="index < depth - 1"
          type="text"
          size="mini"
          @click="depth = index + 1"
        >
          {{ item.label }}
        </a-button>
        <span v-else aria-current="page">{{ item.label }}</span>
      </a-breadcrumb-item>
    </a-breadcrumb>
  </nav>
</template>`,
    `<script setup>
import { ref } from 'vue'

const trail = [
  { id: 'home', label: '设计系统' },
  { id: 'components', label: '组件' },
  { id: 'nav', label: '导航与展示' },
  { id: 'crumb', label: '面包屑' },
]
const depth = ref(trail.length)
</script>`,
    "当前页只呈现文本并标记 aria-current，上级层级保留可点击入口；面包屑容器使用 role=list，分隔符对读屏隐藏。",
    [".arco-breadcrumb", ".arco-breadcrumb-item a", ".arco-breadcrumb-item:last-child", ".arco-breadcrumb-item-separator"],
  ),
  pagination: defineExample(
    "分页",
    `<template>
  <nav aria-label="分页示例">
    <a-pagination v-model:current="page" :total="118" :page-size="10" />
  </nav>
</template>`,
    `<script setup>
import { ref } from 'vue'

const page = ref(3)
</script>`,
    "total 与 page-size 决定总页数，current 双向绑定当前页；为列表项补齐 aria-label、aria-current 与键盘操作，长页码区域应可换行或横向滚动。",
    [".arco-pagination-item", ".arco-pagination-item-active", ".arco-pagination-item-disabled", ".arco-pagination-option"],
  ),
  card: defineExample(
    "卡片",
    `<template>
  <a-card
    hoverable
    role="button"
    tabindex="0"
    :aria-pressed="selected"
    @click="selected = !selected"
    @keydown.enter.prevent="selected = !selected"
    @keydown.space.prevent="selected = !selected"
  >
    <strong>G2 内容面板</strong>
    <p>跟随主题的 G2 内容面板，适合设置与短内容。</p>
    <a-button type="text" size="small" @click.stop="liked = !liked">
      {{ liked ? '取消收藏' : '收藏卡片' }}
    </a-button>
  </a-card>
</template>`,
    `<script setup>
import { ref } from 'vue'

const selected = ref(false)
const liked = ref(false)
</script>`,
    "a-card 提供基础玻璃容器，hoverable 仅用于可点击卡片；卡片内独立操作需阻止冒泡，并为键盘 Enter/Space 与 aria-pressed 补齐语义。",
    [".arco-card", ".arco-card-header-title", "--border-radius-large"],
  ),
  tag: defineExample(
    "标签",
    `<template>
  <div class="tag-row">
    <a-tag
      v-for="tag in tags"
      :key="tag.id"
      size="large"
      checkable
      closable
      :checked="picked.includes(tag.id)"
      @check="(checked) => toggle(tag.id, checked)"
      @close="remove(tag.id)"
    >
      {{ tag.label }}
    </a-tag>
  </div>
</template>`,
    `<script setup>
import { ref } from 'vue'

const tags = ref([
  { id: 'glass', label: '玻璃拟态' },
  { id: 'ai', label: 'AI 生成' },
  { id: 'done', label: '已验收' },
])
const picked = ref(['glass'])

function toggle(id, checked) {
  picked.value = checked
    ? [...new Set([...picked.value, id])]
    : picked.value.filter((item) => item !== id)
}

function remove(id) {
  tags.value = tags.value.filter((tag) => tag.id !== id)
  picked.value = picked.value.filter((item) => item !== id)
}
</script>`,
    "可勾选标签用于筛选或标记，closable 用于移除当前条件；受控移除时需要从数据源删除标签，并为自定义键盘操作补齐 role 与 aria-checked。",
    [".arco-tag", ".arco-tag.arco-tag-checked"],
  ),
  table: defineExample(
    "表格",
    `<template>
  <a-table
    :columns="columns"
    :data="rows"
    row-key="id"
    :row-selection="rowSelection"
    v-model:selected-keys="picked"
    :pagination="{ pageSize: 3, size: 'small' }"
    :scroll="{ x: 460 }"
  >
    <template #status="{ record }">
      <a-tag size="large">{{ record.status }}</a-tag>
    </template>
  </a-table>
</template>`,
    `<script setup>
import { ref } from 'vue'

const picked = ref(['input'])
const rowSelection = { type: 'checkbox', showCheckedAll: true }
const columns = [
  { title: '组件', dataIndex: 'name', sortable: { sortDirections: ['ascend', 'descend'] } },
  { title: '分组', dataIndex: 'group', sortable: { sortDirections: ['ascend', 'descend'] } },
  { title: '状态', dataIndex: 'status', slotName: 'status' },
  { title: '变量数', dataIndex: 'vars', align: 'right' },
]
const rows = [
  { id: 'button', name: '按钮', group: '操作与输入', status: '已验收', vars: 4 },
  { id: 'input', name: '输入框', group: '操作与输入', status: '已验收', vars: 4 },
  { id: 'dialog', name: '对话框', group: '反馈与浮层', status: '评审中', vars: 4 },
  { id: 'table', name: '表格', group: '导航与展示', status: '已验收', vars: 4 },
]
</script>`,
    "列配置以 sortable 开启本地排序，row-selection 与 selected-keys 管理跨页选择；窄屏设置 scroll.x，并为排序表头补齐 aria-sort 与键盘触发。",
    [".arco-table-container", ".arco-table-th", ".arco-table-tr-checked", ".arco-table-pagination"],
  ),
  progress: defineExample(
    "进度条",
    `<template>
  <div
    role="progressbar"
    aria-label="生成设计规范进度"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="progress"
  >
    <div aria-hidden="true">
      <a-progress :percent="progress / 100" :show-text="false" />
    </div>
  </div>
</template>`,
    `<script setup>
import { ref } from 'vue'

const progress = ref(64)
</script>`,
    "将 0–100 的进度除以 100 后传给 percent，外层 aria-valuenow 保留原值，隐藏内部重复 role。圆形进度若指定直径，用 :width=\"72\"，size 只接受 Arco 尺寸档位。",
    [".arco-progress-line", ".arco-progress-line-bar", ".arco-progress-line-text"],
  ),
  alert: defineExample(
    "提示条",
    `<template>
  <a-alert
    v-if="visible"
    type="warning"
    title="当前对比度接近下限"
    closable
    @close="visible = false"
  >
    浅色图片上建议将白色填充提高到 45% 以上，或改用实底。
  </a-alert>
</template>`,
    `<script setup>
import { ref } from 'vue'

const visible = ref(true)
</script>`,
    "Arco Alert 使用 info、success、warning、error 四种类型；危险说明应可关闭且保留在数据源控制下，关闭按钮需具备中文名称。",
    [".arco-alert", ".arco-alert-info", ".arco-alert-success", ".arco-alert-warning", ".arco-alert-error"],
  ),
  toast: defineExample(
    "轻提示",
    `<template>
  <div class="toast-actions">
    <a-button type="primary" @click="show('success', '已复制玻璃 CSS 片段')">成功提示</a-button>
    <a-button type="secondary" @click="show('warning', '填充低于 25%，请检查对比度')">警告提示</a-button>
    <a-button type="primary" status="danger" @click="show('error', '复制失败，请手动复制')">错误提示</a-button>
  </div>
</template>`,
    `<script setup>
import { Message } from '@arco-design/web-vue'

function show(kind, content) {
  const options = { content, duration: 2800, closable: true, showIcon: true }
  if (kind === 'success') Message.success(options)
  else if (kind === 'warning') Message.warning(options)
  else if (kind === 'error') Message.error(options)
  else Message.info(options)
}
</script>`,
    "轻提示通过 Message 的命令式 API 直接触发，duration 与 closable 控制自动消失和手动关闭；组件卸载时清理串联提示使用的定时器。",
    [".arco-message", ".arco-message-info .arco-message-icon", ".arco-message-success .arco-message-icon", ".arco-message-warning .arco-message-icon", ".arco-message-error .arco-message-icon"],
  ),
  dialog: defineExample(
    "对话框",
    `<template>
  <a-button type="primary" @click="open = true">保存为材质预设</a-button>
  <a-modal
    v-model:visible="open"
    title="保存材质预设"
    :footer="false"
    :width="'min(430px, calc(100vw - 32px))'"
    :mask-closable="!saving"
    :esc-to-close="!saving"
  >
    <label class="ag-label" for="preset-name">预设名称</label>
    <a-input
      v-model="name"
      :disabled="saving"
      :input-attrs="{ id: 'preset-name' }"
      placeholder="请输入预设名称"
    />
    <div class="modal-actions">
      <a-button type="secondary" :disabled="saving" @click="open = false">取消</a-button>
      <a-button type="primary" :loading="saving" :disabled="saving" @click="save">确认保存</a-button>
    </div>
  </a-modal>
</template>`,
    `<script setup>
import { ref } from 'vue'

const open = ref(false)
const name = ref('极光玻璃 · 方案 A')
const saving = ref(false)

function save() {
  saving.value = true
  window.setTimeout(() => {
    saving.value = false
    open.value = false
  }, 800)
}
</script>`,
    "a-modal 默认传送至 body 并锁定页面滚动；宿主需补齐 role=\"dialog\"、aria-modal、焦点陷阱与关闭后的焦点归还，提交中阻止 Esc 和遮罩误关闭。",
    [".arco-modal", ".arco-modal-mask", ".arco-modal-header", ".arco-modal-footer"],
  ),
  tooltip: defineExample(
    "工具提示",
    `<template>
  <a-tooltip v-model:popup-visible="open" position="top">
    <a-button
      type="secondary"
      :aria-describedby="open ? 'copy-tip' : undefined"
      @click="open = !open"
      @keydown.esc="open = false"
    >
      复制 CSS
    </a-button>
    <template #content>
      <span id="copy-tip" role="tooltip">复制当前演示材质的 CSS 片段</span>
    </template>
  </a-tooltip>
</template>`,
    `<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>`,
    "a-tooltip 默认悬停触发，popup-visible 可同时支持触屏点击与 Esc 关闭；为内容建立稳定 id，并通过 aria-describedby 关联触发控件。",
    [".arco-tooltip-content", ".arco-tooltip-popup-arrow", "--color-tooltip-bg"],
  ),
  skeleton: defineExample(
    "骨架屏",
    `<template>
  <a-skeleton :loading="loading" animation>
    <a-skeleton-shape shape="square" size="large" />
    <a-skeleton-line :rows="3" :widths="['60%', '90%', '40%']" />
    <template #content>
      <strong>G2 内容面板</strong>
      <p>跟随主题的 G2 内容面板，适合设置与短内容。</p>
    </template>
  </a-skeleton>
</template>`,
    `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const loading = ref(true)
let timer = null

onMounted(() => {
  timer = window.setTimeout(() => {
    loading.value = false
  }, 1400)
})

onBeforeUnmount(() => window.clearTimeout(timer))
</script>`,
    "a-skeleton 在 loading 为 true 时渲染默认骨架插槽，完成后切换到 content 插槽；宿主容器标记 aria-busy，并提供加载状态播报。",
    [".arco-skeleton-shape", ".arco-skeleton-line-row"],
  ),
};
