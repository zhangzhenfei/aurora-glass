# Aurora Glass · 极光玻璃

**2.2.0** 支持原生 HTML、Vue、React 和其他能渲染 DOM 的 Web 技术栈。通用样式无需安装 JS 框架。展示站使用 Vue 3 + Vue Router + Arco Design Vue 2.59。工作台内的生成结果为本地演示，不调用 AI 服务。

## 接入体积

现有项目接入只需加载 CSS，无需新增运行时 JS。固定一种配色可选单文件，需要运行时切换时使用包含 11 套配色的完整入口。按发布文件分别计算 gzip（级别 6），首次加载的增量如下。

| 项目 | 需要加载的样式 | 原始大小 | gzip 传输量约 |
| --- | --- | ---: | ---: |
| 固定单配色，以极光玻璃为例 | `aurora-glass.aurora-light.css` | 10.6 KiB | 2.9 KiB |
| 已有样式库，仅使用主题变量 | `aurora-tokens.css` | 25.1 KiB | 3.3 KiB |
| HTML、Vue、React 通用样式 | `aurora-glass.css` | 32.2 KiB | 5.0 KiB |
| 已有 Arco Design Vue，使用专用适配 | `aurora-glass.css` + `aurora-arco.css` | 73.0 KiB | 11.0 KiB |

通用样式已含全部变量，无需重复加载纯变量文件。已有通用样式时，单独增加 Arco 适配层约 40.8 KiB，gzip 后约 6.0 KiB。AI 资源包、展示站和示例图片无需随应用加载。统计不含项目自身的组件库、额外映射代码与网络请求头。实际传输量取决于打包、服务器压缩和缓存。

运行 `npm run export` 或 `npm run build` 时，脚本会重新测量 CSS 并更新总览与下载页的体积数据。

### 2.2.0 按需接入

2.1 项目可以沿用原来的文件名与属性。新接入时先看 [版本清单](public/aurora-manifest.json)。`entries` 列出需要按顺序加载的文件，`palettes` 按配色 ID 索引单配色文件，`files` 提供原始字节与 gzip 字节。将所需文件放在同一版本目录，例如 `/assets/aurora/2.2.0/`。升级或回退时一起替换清单和对应文件，避免不同版本混用。

单配色 CSS 在根节点生效，包含通用类，适用于整页固定主题。使用 [HTML](public/index-aurora.html)、[Vue](public/EmailForm.vue) 或 [React](public/EmailForm.jsx) 示例时，将 `aurora-glass.css` 与示例置于同一目录，固定主题可把导入替换为对应的单配色文件。需要局部嵌套、动态换色或 Arco 适配时保留完整入口。已有样式库可参考 [变量映射](public/project-theme.css)。

AI 先读取 `aurora-glass.json` 的 `textRoles`、`typographyPolicy` 和 `guide.checklist`。例如，审批状态使用正文，Arco Tag 选 `large` 才是 14px。非关键编号、版本、时间与徽标计数可用 12px。给每项小字注明用途，控件受限时保留任务与操作的可见性，检查 320、390、1200、1280、1366 和 1440px 下的换行与横向滚动。

## 选择接入方式

- 自有页面和原生元素使用 [aurora-glass.css](public/aurora-glass.css)，按需添加 `ag-*` 类。HTML、Vue 用 `class`，React 用 `className`。在[下载页](http://127.0.0.1:5193/#/resources/download)选择对应示例。
- 已有组件库或自定义样式使用 [aurora-tokens.css](public/aurora-tokens.css)，它只提供 `--ag-*` 变量。通过组件库公开的主题 API、CSS 变量或项目选择器映射所需属性，沿用原有布局和行为。两份 CSS 任选一份，完整样式已包含变量。
- 使用 Arco Design Vue 的项目可继续按下文顺序引入专用适配层。其余项目无需安装 Arco 或导入 `aurora-arco.css`。

两种通用入口都可在 `html` 或局部容器设置 `data-ag-palette="forest-dark"`，直接使用 `palettes` 中任意 ID。切换时只更新属性。未指定时继承上层，顶层默认极光浅色。局部需要恢复浅色时显式指定 `aurora-light`。挂载在作用域外的 Portal 或 Teleport 应同步挂载点的配色。Shadow DOM 内可继承变量，使用类样式时需将样式表引入对应的 shadow root。

已有库的映射示例。把选择器换成项目公开的主题入口，避免覆盖全站同名组件。需要纯色的属性用 `--ag-action-blue` 等颜色值，渐变用 `background`。

```css
@import "./aurora-tokens.css";

[data-ag-palette] .project-card {
  color: var(--ag-text-body);
  background: var(--ag-panel);
  border-color: var(--ag-border-soft);
  border-radius: var(--ag-g2-radius);
}
```

## 展示站

右上角的配色菜单提供 Arco 原生和 11 款 Aurora 配色。选择配色时自动匹配浅色或深色，偏好仅保存在当前浏览器，与今日工作台分开。桌面侧栏可以收起为图标导航，992px 以下使用导航抽屉。组件分组在组件库内筛选。

**2.0.0** 明暗各一套中性色阶。11 套配色共用文字角色、极光色块和光斑位置。材质滑杆直接显示底层不透明度，G1–G4 浅色为 44/76/88/94%，深色为 58/87/92/96%，模糊均为 28/20/12/28px。深色参数读取 `guide.materials[].dark`，实际 CSS 直接引用对应的 `--ag-gN-*`。`ag-surface-content` 用于短内容，长文、代码和表格使用 `ag-solid` 实底。标题、正文、元数据分别使用 `ag-title`、`ag-body`、`ag-meta`。

**1.5.4** 输入框、多行文本和选择框聚焦沿用 Arco 单层边框，错误态保留错误色和修复提示。深色主按钮在默认、悬停、按下、加载和禁用时均无投影，保留键盘焦点轮廓。浅色主按钮保留柔影。Arco 皮肤与独立 HTML 示例遵循同一规则。

**1.5.5** 深色单选、复选、开关、分段按钮、圆角标签页和当前页码移除选中外投影。单选与复选用 `--ag-line` 区分未选边界。带文字的按钮优先通过 `#icon` 插槽放置前置图标。实验台的圆形进度使用 `:width="72"` 指定直径。

正文用 `--ag-text-body`，任务标题采用 14/22px、500 字重。实底正文对比度目标 10:1，玻璃合成后正文、说明、元数据分别至少 7:1、5.5:1、4.5:1。相同文字角色在各配色实底上相对基线偏差不超过 10%。

**1.6.1** 排版示例、实验台接入代码与工具提示随当前配色切换。排版页按字段对齐展示文字角色，窄屏重排字段并保留完整的变量名。

默认浅色 `aurora-light` 为极光玻璃，默认深色 `aurora-dark` 为极夜烟熏玻璃。工作台配色沿用原 ID，`light` 和 `dark` 对应琥珀浅色、琥珀深色。用 `?palette=forest-dark#/components` 预览森息夜语。有效 `palette` 优先决定模式，显式 `theme=native` 仍保留原生皮肤。

资源包 `palettes` 包含 `id`、`name`、`mode`、`accent`、`canvas`、`panel` 和 `overrides`。手动读取 JSON 时先合并基础和明暗变量，再应用所选 `overrides`。展示站和 Arco 适配层沿用 `body` 上的 `arco-theme` 与 `data-palette`，不与通用配色属性混用。G1–G4 填充包含渐变，请用 `background` 引用。

## 本地预览

使用 Node.js 22 和 npm：

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5193 --strictPort
```

打开 `http://127.0.0.1:5193/#/overview` 预览 G1–G4 材质，复制当前 CSS，或从场景模板进入「AI 工作台」沿用所选材质。总览还可以浏览设计规范、打开业务表格和品牌展示、试用 Arco 组件并查看代码。顶栏可搜索页面、组件和变量。预览链接支持 `theme=native|aurora`、`mode=light|dark`，例如 `http://127.0.0.1:5193/?theme=aurora&mode=dark#/components`。

## 给 AI 使用

### Aurora Glass 技能

[技能入口](skills/aurora-glass/SKILL.md)支持新建、适配、审查和按要求修复。使用 `$aurora-glass` 或让 AI 读取该文件。用户指定其他风格时沿用原体系。示例请求如下。

> $aurora-glass 给现有审核页接入森息夜语，保留控件布局、筛选和权限。对照原始页面验收手机与桌面。

> $aurora-glass 只审查工作台的可读性和主题切换，标出依据和未测项。

`npm run export` 将同次生成的清单和清单内的全部资源同步到 `skills/aurora-glass/assets/`。分发时保留整个技能目录。安装目录如为独立副本，更新时要同步整个目录。构建不会写入用户级技能库。业务项目只需引入选中的样式文件，技能脚本与示例不进入产品运行时。

在设计系统根目录可直接查询或审查。脚本只依赖 Node.js，支持从外部工作目录按绝对路径运行。

```sh
node skills/aurora-glass/scripts/spec.mjs business input table --arco
node skills/aurora-glass/scripts/spec.mjs typography
node skills/aurora-glass/scripts/audit.mjs public/EmailForm.vue
```

静态审查返回 0 仍可能含待核项。参见[验收依据](skills/aurora-glass/references/checklist.md)和[独立会话复测](tests/skill-eval.md)。

### 文字层级

按 `textRoles` 选角色，`typography` 对应 `typeScale`，`weight` 是字重，`color` 从合并配色后的变量中读取。例如 `fieldHelp` 和 `description` 均用 14/22px 与 `--ag-text-secondary`。HTML 示例提供 `ag-label`、`ag-help` 和 `ag-error`，可直接搭配 Arco 组件使用。

默认使用 14/22px。用户理解、选择、输入和纠错所需的内容保留正文。仅非关键时间、编号、版本和徽标计数用 12px。13px 只用于明确指定的紧凑场景。空间不足时说明文字可换行，色板变量名和图标名保持完整单行，按可用宽度减列。Arco 组件内部保留原生尺寸。交付时逐项解释小字例外并检查明暗模式的实际合成对比度。

### 通用 Web 项目

提供 [aurora-glass.json](public/aurora-glass.json) 并说明目标技术栈。`integration.examples` 包含 HTML、Vue、React 与已有样式库的接入示例。仅在采用 Arco Design Vue 时读取 `arco.components`。既有组件库还可搭配纯变量文件。

> 请读取 Aurora Glass 资源包，给内容团队设计一个生成记录页。可以按任务名和状态查询、分页、查看详情、删除草稿。先依据 guide.modes 选择模式，列出组件 id、区域、键盘行为和异常状态。使用 cssText 和组件对应的 vars，保留项目已有业务接口。完成后按 guide.checklist 说明实测结果和未测项。

这个任务的主操作是查找记录，适合 `business`。以 `input`、`select`、`button`、`table`、`pagination` 组合查询区和结果区。首次为空时提供创建入口，筛选无匹配时允许清空条件。删除前用 `dialog` 指明对象和影响，焦点先落在取消按钮。移动端允许结果表局部滚动。

如果目标换成创作方案，使用 `studio`，从 `textarea`、`radio`、`slider` 开始。素材展示和欢迎页使用 `brand`。可视化站中的临时参数只供探索，默认资源包始终导出标准参数。

### 使用 Vue 3 + Arco Design Vue 的项目

在项目中按顺序引入 Arco 默认样式、Aurora Glass 基础变量和 Arco 适配层：

```js
import { createApp } from "vue";
import ArcoVue from "@arco-design/web-vue";
import "@arco-design/web-vue/dist/arco.css";
import "./aurora-glass.css";
import "./aurora-arco.css";
import App from "./App.vue";

// Aurora 模式；恢复 Arco 默认外观时设为 "native" 或移除属性
document.documentElement.dataset.theme = "aurora";

createApp(App).use(ArcoVue).mount("#app");
```

`aurora-arco.css` 只在 `html[data-theme="aurora"]` 下定制 Arco。两种皮肤都用 `document.body.setAttribute("arco-theme", "dark")` 开启深色，`document.body.removeAttribute("arco-theme")` 恢复浅色。`aurora-glass.css` 会同步切换 `--ag-*` 变量。完整 JSON 用 `darkTokens` 覆盖 `tokens` 的同名键，`foundation.tokens.json` 保留基础值。深色下使用浅色操作文字，白字主按钮始终使用深色渐变。

提供给 AI 时，请同时读取 [aurora-glass.json](public/aurora-glass.json) 与 [aurora-arco.css](public/aurora-arco.css)。前者给出场景、组件、状态、键盘、Token 和 Vue 示例；后者给出真实主题映射。提示词示例：

> 请读取 Aurora Glass 资源包和 aurora-arco.css，用 Vue 3 + Arco Design Vue 实现任务审核页。保留 Arco 原生组件与校验，不重写按钮、输入框或表格。根节点用 `data-theme` 提供 native / aurora 切换，确保切换时不重建表单、不丢筛选和勾选。完成后按 guide.checklist 报告验证结果。

## 使用文件

| 文件 | 用途 |
| --- | --- |
| [完整包](public/aurora-glass.json) | `instructions` 给出读取顺序，`guide` 包含三种页面模式、Arco 接入规则、异常路径、检查项和参考来源，`components` 按 `id` 查询，`arco.components` 提供 20 个 Vue + Arco 示例。 |
| [纯变量 CSS](public/aurora-tokens.css) | 11 套配色和全部 `--ag-*` 属性，用于接入已有样式库。 |
| [基础 CSS](public/aurora-glass.css) | `--ag-*` 变量、玻璃、按钮、表单、标签与动效基础类。示例 HTML 中的事件、路由和数据需结合项目实现。 |
| [Arco 主题 CSS](public/aurora-arco.css) | 面向 `@arco-design/web-vue` 2.59 的可独立引入主题层，覆盖按钮、输入、选择、日期、表格、分页、弹窗、抽屉、消息、工具提示、骨架屏等真实状态。 |
| [带类型的基础变量](public/foundation.tokens.json) | 采用 DTCG 2025.10 的颜色、长度、时间、贝塞尔曲线、字重与别名写法。复合光影、渐变与透明填充等 CSS 表达式保留在完整包中。 |
| [品牌参考](references/brand.png) · [产品参考](references/studio.png) | 本地对照图。材质参数是实现选值，未从图片反推源码。 |

基础 HTML 示例：

```html
<link rel="stylesheet" href="aurora-glass.css">
<main class="ag-canvas ag-body" data-ag-palette="aurora-light" style="padding:var(--ag-space-24)">
  <section class="ag-glass ag-g2" style="padding:var(--ag-space-24)">
    <h2>生成简报</h2>
    <label class="ag-label" for="brief">报告主题</label>
    <input class="ag-field" id="brief" placeholder="例如本季度产品反馈">
    <button class="ag-btn ag-primary" type="button">预览简报</button>
  </section>
</main>
```

## 交互动效

展示站的 64px 顶栏始终保留面包屑、搜索与配色。下滑超过 8px 后，玻璃底色与分隔线在 180ms 内渐显，回顶时淡回。顶栏高度保持不变。页面跳转到锚点时为顶栏预留 8px 间隙，关闭搜索或手机导航时将焦点还给触发按钮并保留阅读位置。开启减少动态时直接切换，开启减少透明度或浏览器不支持背景模糊时使用实底。

在「图标与动效」里体验指针跟随、磁吸和列表选择。参考 React Bits 的 [Spotlight Card](https://reactbits.dev/components/spotlight-card)、[Tilted Card](https://reactbits.dev/components/tilted-card)、[Magnet](https://reactbits.dev/components/magnet) 与 [Animated List](https://reactbits.dev/components/animated-list)。

切换页面、分组或键盘焦点时保持内容可见。仅在新增内容首次出现或用户主动重播时使用 `ag-reveal`，用 `style="--ag-index:2"` 指定第三项。每项错开 36ms，第五项及之后的延迟均为 144ms。

组件库卡片悬停时轻抬 1px，指针附近的边缘微亮，阴影保持不变。键盘聚焦只显示轮廓。3° 倾斜与 4px 抬升仅用于品牌演示。表格和正文保持静止。触屏和减少动态效果时关闭指针跟随，保留静态反馈。集成时查阅 `guide.motion`。

## 展示站结构

- `src/App.vue`：Vue 外壳、侧栏、面包屑、全局搜索 `⌘K`、主题切换与导出入口。
- `src/router.js`：哈希路由，保持原 URL 与 `#/arco` 实验台。
- `src/shared/`：Vue 3 版复制按钮、代码块、SpotlightTilt、MagneticButton、SlideSelect、通知与主题状态。
- `src/pages/`：总览、5 个规范页、组件库与 20 个真实 Arco 演示、3 个模板、4 个资源页和 Arco 实验台。
- `src/arco-theme.css`：唯一全局 Arco 适配样式源；由导出脚本复制到 `public/aurora-arco.css`。
- `src/arcoExamples.js`：按组件 id 组织的 Vue + Arco 示例，由资源包统一导出。
- `work/react-1.1.1/`：迁移前的 React 源码归档，只读保留，不参与构建。

## 维护与验证

修改 `src/system.js`、`src/tokens.js`、`src/components.js`、`src/guide.js`、`src/integration.js`、`src/arcoExamples.js` 或 `src/arco-theme.css` 后运行导出，刷新清单和资源文件。

```sh
npm run export
node --test tests/design-system.test.mjs
```

开发服务器运行时打开 [阅读回归页](http://127.0.0.1:5193/tests/reading.html)。用 11 套配色和明暗两种 Arco 原生皮肤，在 320、390、768、1440px 检查关键文字、当前导航、横向溢出和布局差异。排版页逐项核对 `textRoles` 的渲染值，间距、圆角和图标示例检查名称是否完整。工作台会实际触发模拟生成，额外覆盖 1280px，检查三张预览卡和心率、睡眠柱图是否被裁切。桌面另检查实验台的接入代码与 Aurora 提示箭头，总览还验证 991/992、1199/1200px 的侧栏与顶栏。局部底色检查仅筛查明显的明暗错配，透明叠层、图片和渐变仍需在实页复核。展开小字样本可检查 Arco 内置控件、字阶展示与自定义内容。该页面仅供本地验证，不进入生产包。

阅读页会逐个检查可见的低于 14px 的文字并记录用途，额外检查九种业务表格宽度、固定操作列、顶栏回焦、配色菜单的滚动定位和所有单配色文件。[交互回归页](http://127.0.0.1:5193/tests/interactions.html) 检查明暗两种模式、手机和桌面上的校验、焦点环回、浮层边界和换肤保持。两页只用于本地验证。

### 跨框架与真实页面对照

先运行 `npm run export`。下列命令仅在 `work/acceptance/runtime` 准备测试依赖。生成后在开发服务打开 [真实框架挂载检查](http://127.0.0.1:5193/work/acceptance/frameworks/index.html)，可查看 HTML、Vue 3、React 18 对应的表单，核对字号、输入重置、11 套配色与窄屏溢出。缓存完整时可在 npm 命令中增加 `--offline`。

```sh
npm install --prefix work/acceptance/runtime --ignore-scripts --no-audit --no-fund --no-save --no-package-lock react@18.3.1 react-dom@18.3.1
node tests/frameworks.mjs
```

同级目录存在 `weitibao-next/product-next` 和 `weitibao-next/product-demo/assets` 时，运行 `npm run preview:host`。依次打开任务中心的 [原版](http://127.0.0.1:5196/#tasks)、[浅色](http://127.0.0.1:5196/?palette=aurora-light#tasks) 和 [深色](http://127.0.0.1:5196/?palette=aurora-dark#tasks)，切换列表与看板，筛选紧急任务并搜索“质保”。服务仅监听本机，使用宿主示例数据，按白名单读取原文件，样式映射见 `tests/host-theme.css`。这些验证资源不会进入生产包。

### 完整构建

```sh
npm run build
npm test
```

`npm run build` 会自动导出资源，执行 Vite 构建到 `dist/client`，再生成 Sites 交付目录。版本以 `guide.version` 和 `package.json` 为准：变更已有变量含义或组件 id 时更新主版本并写出迁移映射；新增向后兼容的组件或参数升级次版本；修正说明或样式细节升级补丁版本。新组件需要补齐选用条件、反例、状态、键盘行为、变量、HTML 示例、Arco Vue 示例与真实预览。发布前还需在合成后的实际背景上检查两套主题的可读性、焦点、弹层与状态保持。
