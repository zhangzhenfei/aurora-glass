# Prototype Instructions

Aurora Glass 动效参考 React Bits 的连续跟随、自然回弹与错峰入场。快速改变目标时保留运动的连续性，并提供减少动态效果的静态反馈。

展示站与 Arco 实验台使用 Vue 3 + Arco Design Vue 真实组件。皮肤切换 `html[data-theme]`，明暗独立使用 `body[arco-theme="dark"]`，不重挂载组件、不整页淡入。弹层焦点由全局 `src/shared/focus.js` 管理。迁移前的 React 源码归档在 `work/react-1.1.1/`，不参与构建。

原生与 Aurora 切换时保持布局稳定。核对整组控件、换行、下方区块位置和页面滚动高度，尤其检查窄屏下的按钮组。

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## 跨框架接入

对外资源兼容原生 HTML、Vue、React 和其他 Web 技术栈。通用样式与纯变量支持在整页或局部用 `data-ag-palette` 选择配色。已有组件库保留自己的排版、布局和交互，按需映射 `--ag-*`。Arco 专用约定仅适用于展示站和使用该库的项目。

## 展示站与 Arco 适配约定（2026-12-21）

- 公共顶栏始终吸顶。滚动时仅改变毛玻璃底色、细分隔线和轻阴影，保留顶栏与控件高度。锚点和键盘焦点要避开顶栏。
- Arco Design Vue 2.59 是间距、24 栏栅格、断点、字体栈、正文字阶与控件尺寸的唯一基线。Aurora 只定制颜色、玻璃材质、阴影、圆角与动效；Button 沿用 24/28/32/36px，组件内边距与 gutter 交给 Arco。
- 优先复用 Arco 内置功能和默认控件。侧栏使用 Menu 的 show-collapse-button 和 breakpoint="xl"，保留右下角原生折叠图标。Layout.Sider 同步宽度，不再另设折叠入口。
- 标题沿用 Arco h1–h6 的 36/32/28/24/20/16px、500 字重与行高。`compact` 13px 与 `small` 12px 对应 Arco body-2/body-1；Aurora 仅保留 48px display 与 32px data 展示字阶。
- 响应断点为 xs<576、sm≥576、md≥768、lg≥992、xl≥1200、xxl≥1600；页面最大宽度 1280px 居中，外壳留白 16/24/32px。组件间距只用 4/8/16/24，页面级留白可用 32/48。
- `src/arco-theme.css` 只写颜色、圆角、阴影、背景与动效，不声明 padding、margin、宽高、字体族/字号/字重/行高或边框宽度。需要描边时改 `border-color` 或使用 inset box-shadow，避免 native 与 aurora 切换时尺寸、换行和滚动高度变化。
- 模板禁止按主题增删影响布局的 class。真实 Arco 控件不加 `.btn`、`.mini-btn` 等自定义尺寸类；页面局部样式优先复用 Arco 原生 size 与内边距。
- 侧栏使用 Arco Layout.Sider 与 Menu，桌面可收起为图标导航，992px 以下切为抽屉。右上角统一选择原生或 Aurora 配色，明暗随配色，不额外放日月开关。侧栏只做导航，参数调节、生成和下载各在对应页面。窄屏纯图标按钮移除文字插槽，检查图标居中。
- 卡片标题 16/24px、500 字重。正文、用途、字段标签与常规操作 14/22px，计数和辅助元数据 12px。主按钮不叠内白线，选中前景与底色成对切换，键盘焦点保留。
- 常规组件卡片悬停只轻抬 1px，保留局部中性边缘反光，避免彩色光晕、倾斜和加深投影。键盘聚焦只显示轮廓，品牌动效样例可单独演示倾斜。
- 按 `kit.textRoles` 选择文字。正文使用 `text-body`，说明、帮助、参数与错误保留 14/22px。12px 限非关键时间、编号、版本和徽标计数，13px 限明确的紧凑场景。窄屏优先换行或减列。检查深色玻璃合成对比度和 `tests/reading.html` 的小字样本。
- 输入框、多行文本和选择框聚焦沿用 Arco 单层边框，错误时换成错误色，不叠加光圈、投影或内层描边。深色主按钮各状态无投影，保留键盘焦点轮廓。浅色主按钮保留柔影。同步检查 Arco 皮肤与导出 HTML 样式。
- 明暗各用一套中性色阶与材质。11 套配色共用阅读层级和 Arco 几何，保留品牌色、光斑和轻微冷暖差异。切换保留页面状态。暗色默认极夜烟熏玻璃。
- G1–G4 的填充、模糊、描边、阴影及饱和度取自 `src/tokens.js`。动态预览用 `activeMaterials`，实底阅读用 `ag-solid`。正文、任务和操作用 text-body，任务标题 14/22px、500。长文、代码、表格用实底，不重复模糊。跨配色检查同角色实底对比度偏差在基线 ±10% 内。
- 全局背景以亮色为准。明暗共用四处径向色块、四个柔光光斑和底层渐变，位置、范围和方向保持一致。暗色只调色相和亮度，不叠加光带或其他图形。保留中性面板、描边与 G1–G4 填充强度。总览、材质与工作台保留同一张 `aurora.webp`，检查光纹在玻璃内外是否连续。
