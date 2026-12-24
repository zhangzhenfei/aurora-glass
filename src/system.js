import { tokens, darkTokens, palettes, cssText, typeScale } from './tokens.js'
import { guide } from './guide.js'
import { components } from './components.js'
import { arcoExamples } from './arcoExamples.js'
import { integration } from './integration.js'

export { tokens, cssText, typeScale, guide, components, arcoExamples }

function role(label, typography, color, weight = typeScale[typography][2]) {
  return { label, typography, color, weight }
}

export const kit = {
  name: 'Aurora Glass', version: guide.version,
  integration,
  instructions: [
    '沿用项目已有的 Web 框架、样式库和交互。没有指定框架时可用原生 HTML。按 integration 选择接入方式，自定义正文默认 14/22px。仅在项目已使用或明确指定 Arco Design Vue 时应用 arco 规则。',
    '使用原生元素时引入 aurora-glass.css（cssText），按需添加 ag-* 类。integration.examples 提供 HTML、Vue、React 示例，其他框架使用等价的 DOM 属性。',
    '已有组件库优先单独使用 aurora-tokens.css，通过库的主题 API、CSS 变量或局部选择器映射 --ag-*。保留组件的排版、尺寸、校验、键盘和焦点行为。integration.examples.css 中的选择器请替换为实际项目的类名。',
    '在 html 或局部容器设置 data-ag-palette 为 palettes 中的 id，明暗自动匹配。弹层若挂载在容器外，给挂载点同步配色。使用 JSON 时依次合并 tokens、深色时的 darkTokens 和所选配色的 overrides。',
    '按 textRoles 选择角色，typography 查 typeScale，color 查当前配色的同名变量，weight 为字重。说明、限制、帮助和纠错都用正文，次要内容优先降色。',
    '对照 typographyPolicy 验收小字和交互状态。从 integration.manifestFile 查询同版本的 CSS 和示例。单一固定配色可只加载清单中的对应 CSS，切换配色使用通用入口。',
    '仅非关键时间、编号、版本和徽标计数用 12px。13px 只用于明确指定的紧凑场景。空间不足时先精简、换行、减列或增高，禁止缩字。验收时逐项报告低于 14px 的自定义文字及理由。',
    '短内容使用 ag-surface-content，长文、表格与代码使用 ag-solid 实底。标题、正文、元数据可用 ag-title、ag-body、ag-meta。仅使用主题语义变量，禁止自配正文颜色、透明度、模糊或重复玻璃。',
    '从 guide.modes 选择模式，查找 guide.flows 中 mode 相同的任务流程。结合用户要求，写明所选场景、页面区域和状态。',
    '优先沿用项目栅格和断点。项目没有布局规范时，按视口宽度选取 guide.layout 中 min 不超过该宽度的最大一档，margin 是外壳留白，gap 是建议栏距。',
    '项目的接口、权限和内容约束优先。提示词上限、生成数量、可删除状态、重试策略等示例值仅供演示。缺少依据时保留待确认项，不编造接口能力。',
    '按 id 查 components。先看 use 和 avoid，再处理 states 与 keyboard。example 是通用 HTML 结构；使用 Vue 3 + Arco Design Vue 时，查 arco.components[id] 获取 template、script、notes 与 themeVars，并保留 Arco 原生事件和校验。',
    '可选 Arco Vue 适配按顺序加载 @arco-design/web-vue/dist/arco.css、cssText 与 aurora-arco.css。沿用 guide.arco.rules 的主题属性，切换保留组件和表单状态。',
    'tokens 的键与 CSS 自定义属性 --ag-<键> 对应。自定义布局用 space-4/8/16/24，32/48 只用于页面外部留白。控件高度跟随项目原有组件。',
    'typeScale 的三列依次为字号 px、行高 px 和字重。display 48px 与 data 32px 仅用于展示。明暗模式分别检查玻璃合成后的最低对比度，正文目标 7:1，说明 5.5:1，元数据 4.5:1。',
    '按 guide.motion 选择动效。CSS 包含入场和按压类，指针位置追踪由宿主按交互规则实现。',
    '对照 guide.rules 和 guide.checklist 验收。报告实测屏宽、操作与未测项。新增例外请标明理由，不擅自改变基础变量。',
  ],
  typographyPolicy: {
    minimumBodyPx: typeScale.body[0],
    allowedSmallRoles: { metadata: '非关键时间、编号或版本', count: '不影响操作决策的徽标计数' },
    compact: '13px 仅在明确指定紧凑模式时使用，字段、纠错、常规操作和决定任务下一步的状态仍用正文。',
    examples: [
      { avoid: '上传限制用 12px 灰字', use: 'fieldHelp', reason: '限制会决定用户能否上传，窄屏允许换行。' },
      { avoid: '表格把待审核和任务编号都当成元数据', use: 'tableCell', reason: '状态使用 14px 并保留文字，编号可以使用 metadata。' },
      { avoid: '将删除按钮缩小到 12px 或裁去一半', use: 'action', reason: '优先给操作列留足宽度，横向滚动时保持操作可达。' },
      { avoid: '在玻璃上再次降低整段文字透明度', use: 'description', reason: '次要文字使用语义颜色，长文和表格使用实底。' },
    ],
  },
  textRoles: {
    pageTitle: role('页面标题', 'heading', 'text-primary'),
    sectionTitle: role('区块标题', 'section', 'text-primary'),
    cardTitle: role('卡片标题', 'subheading', 'text-primary'),
    body: role('正文', 'body', 'text-body'),
    taskTitle: role('重要任务标题', 'body', 'text-body', 500),
    disabled: role('禁用内容', 'body', 'text-disabled'),
    description: role('内容描述', 'body', 'text-secondary'),
    fieldLabel: role('表单标签', 'body', 'text-body'),
    fieldHelp: role('表单帮助', 'body', 'text-secondary'),
    error: role('错误提示', 'body', 'danger'),
    parameterLabel: role('参数名称', 'body', 'text-secondary'),
    parameterValue: role('参数数值', 'body', 'text-primary', 500),
    tableCell: role('表格内容', 'body', 'text-body'),
    action: role('常规操作', 'body', 'text-body'),
    metadata: role('非关键时间、编号和版本', 'small', 'text-muted'),
    count: role('徽标计数', 'small', 'text-muted'),
  },
  guide, typeScale, components, tokens, darkTokens, palettes, cssText,
  arco: {
    ...guide.arco,
    components: arcoExamples,
  },
}

export function exportKit() {
  const download = document.createElement('a')
  const file = new Blob([JSON.stringify(kit, null, 2)], { type: 'application/json' })
  download.href = URL.createObjectURL(file)
  download.download = `aurora-glass-${kit.version}.json`
  download.click()
  setTimeout(() => URL.revokeObjectURL(download.href), 30000)
}
