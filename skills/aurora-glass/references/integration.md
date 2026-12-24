# 选择接入方式

从本技能的 [assets](../assets/aurora-manifest.json) 取文件，引用目标应用打包后实际可访问的相对路径。只带上使用的入口及其依赖，复用项目已安装的同版资源。不要让产品运行时依赖技能目录、设计站、示例或 JSON。

映射方向是 `--宿主变量: var(--ag-语义变量)`。不要手抄各套配色的色值重新声明 `--ag-*`。局部皮肤可直接用纯变量文件和局部属性选择器。

| 宿主 | 样式入口 | 接入要点 |
| --- | --- | --- |
| 原生标签，含 Vue、React | `aurora-glass.css` | 按需用 `ag-canvas ag-body`、`ag-surface-content`、`ag-solid`、`ag-label`、`ag-help`、`ag-field`、`ag-btn ag-primary`。固定单色时可改用清单中 `palettes[id]` 的单个文件。 |
| 现有组件库、私有主题 | `aurora-tokens.css` | 在项目已有主题 API、CSS 变量或局部选择器中映射 `--ag-*`。纯变量文件不提供 `ag-*` 类。保留组件尺寸、排版、默认交互。 |
| 使用 Arco Design Vue 且需要整站皮肤 | Arco 原生 CSS → `aurora-glass.css` → `aurora-arco.css` | 仅 `html[data-theme="aurora"]` 启用。恢复原生用 `native` 或移除该属性。暗色同步 `body[arco-theme="dark"]`，浅色移除。局部需求优先纯变量，避免整站皮肤越界。 |

通用示例可选 [HTML](../assets/index-aurora.html)、[Vue](../assets/EmailForm.vue)、[React](../assets/EmailForm.jsx)、[已有控件](../assets/project-theme.css)。组件示例是结构参考，沿用实际业务行为。

- 把 `data-ag-palette` 放在页面根节点或局部边界，值取 `spec.mjs` 输出的 ID。局部样式限定在该范围内，向挂载在外部的关联浮层同步相同主题，不污染其他页面。用户未要求时不加选择器。换肤操作仅更新主题，保留输入、筛选、勾选、排序、分页和焦点。
- 检索、表格和审核容器用 `data-ag-mode="business"`。正文区域用 `ag-solid`，纯变量模式用 `background: var(--ag-panel)` 且无模糊。标题、正文、说明、错误分别映射 `--ag-text-primary`、`--ag-text-body`、`--ag-text-secondary`、`--ag-danger`。前景和底色配套更换。
- 无宿主规范时查 `spec.mjs layout`。优先 4px 图文、8px 同组、16px 卡片内外、24px 主区块，32/48px 留给外部留白。数值与单位一起换行，短标识和变量名减少分栏后保持完整。窄屏宽表可局部滚动，确保操作列可达。
- Vue + Arco 优先库的 size、gutter、校验、弹层、菜单折叠与断点。皮肤层不改字号、行高、间距、尺寸、边框宽度。避免给库控件叠加通用控件类。按需在 `spec.mjs` 的场景命令末尾加 `--arco` 取原生示例。
- 需要新增配色选择器时，优先放在已有工具区。Arco 项目用 ASelect，给它独立容器或明确的 flex 占位。默认宽度可能占满整行。核对标题换行和下方首个字段的纵坐标。选中最长项后，检查文字区域的 scrollWidth 与 clientWidth，为内边距、图标和箭头留足空间。
