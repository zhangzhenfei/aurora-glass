---
name: aurora-glass
description: 在用户指定 Aurora Glass（极光玻璃）或项目已采用该设计系统时，新建 Web 界面、为现有页面适配配色与玻璃材质、审查或修复视觉问题。支持 HTML、Vue、React 和现有组件库。普通毛玻璃效果或其他设计体系不自动套用。
---

# 极光玻璃

先确定任务范围、宿主框架、已有主题入口和用户必须保留的行为。沿用项目约定、权限、数据与接口。只要建议、方案或审查时只读。没有指定 Aurora 且项目未采用时沿用原设计。

## 选择规则

以下路径相对本技能目录。用实际目录替换 `SKILL`，命令可在宿主项目执行。按主任务选择场景，读取匹配的流程、配色和相关组件。示例数值不代表产品规则。

```sh
node "$SKILL/scripts/spec.mjs" business input button table
node "$SKILL/scripts/spec.mjs" studio textarea radio button --arco
node "$SKILL/scripts/spec.mjs" brand card
```

- 检索、审核、密集数据用 `business`，创作、配置、预览用 `studio`，品牌展示用 `brand`。按需查询 `spec.mjs typography`、`materials`、`layout`、`motion`、`rules` 或 `checklist`。
- [资源清单](assets/aurora-manifest.json)提供同版文件、体积及示例。无 Node 时直接按键读取 [设计数据](assets/aurora-glass.json) 的 `guide`、`textRoles`、`typeScale`、`components`。使用实际存在的配色 ID 和变量。仅 Vue + Arco 查 `arco`。

## 按目标行动

- **新建** 按[接入说明](references/integration.md)选择最小样式入口。优先现有组件。无框架要求可用原生 HTML。根据任务设计区域、主操作、可见标签、键盘路径、结果及恢复方式。只实现有依据的功能，模拟数据标明来源。
- **适配** 先记下原有布局、尺寸、焦点和关键状态。按[接入说明](references/integration.md)在已有主题入口映射语义变量。保持原控件、原生事件、校验、权限和交互，限定作用域。不要为换肤引入组件库、重挂载、改间距或新增独立开关。分别比较原页面与适配后初始页面、换肤前与换肤后的位置。
- **审查** 对照[验收清单](references/checklist.md)给出位置、复现条件、影响和最小修正。只在要求修复时改动，修复后复测原场景。

## 容易遗漏的细节

- 自定义正文、帮助、限制、纠错、状态和操作用 14/22px。主次靠语义色区分。12/18px 限非关键时间、编号、版本和徽标计数。13/21px 限明确紧凑模式，关键操作和纠错仍用正文。窄屏减列或换行，操作完整可达。保留库原生几何。
- 用 `--ag-*`。G1 外壳、G2 短内容、G3 控件、G4 浮层。表格、密集数据、代码及长文用实底。禁止重复模糊、降低文字容器透明度或自配光晕。聚焦字段单层边框，保留键盘焦点，暗色主按钮无投影。
- 宿主已有控件库时，新增控件也沿用该库。保留原有样式作用域，避免把 scoped 选择器移到全局。选择器用最长的选项实测，检查文字区是否截断。

## 交付前

对涉及的页面和自定义样式运行 `node "$SKILL/scripts/audit.mjs" 文件…`，逐项判断待核项。再按[验收清单](references/checklist.md)用可用且获准的浏览器验证。报告场景、接入方式、实测宽度与配色、关键交互、低于 14px 的自定义文字及理由、未测项。只有静态证据时明确标示，不能推断浏览器或对比度通过。没有源码或工具时直说限制。
