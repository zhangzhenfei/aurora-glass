import {
  AlignLeft,
  AppWindow,
  Bell,
  BellRing,
  CircleDot,
  Component,
  CreditCard,
  Gauge,
  LayoutTemplate,
  ListFilter,
  ListOrdered,
  MessageCircle,
  MousePointerClick,
  PanelsTopLeft,
  Route,
  SlidersHorizontal,
  SquareCheck,
  Table2,
  Tags,
  TextCursorInput,
  ToggleLeft,
} from "lucide-vue-next";

export const COMPONENT_ICONS = {
  button: MousePointerClick,
  input: TextCursorInput,
  textarea: AlignLeft,
  select: ListFilter,
  radio: CircleDot,
  checkbox: SquareCheck,
  switch: ToggleLeft,
  slider: SlidersHorizontal,
  tabs: PanelsTopLeft,
  breadcrumb: Route,
  pagination: ListOrdered,
  card: CreditCard,
  tag: Tags,
  table: Table2,
  progress: Gauge,
  alert: BellRing,
  toast: Bell,
  dialog: AppWindow,
  tooltip: MessageCircle,
  skeleton: LayoutTemplate,
};

export const GROUP_META = {
  操作与输入: {
    icon: MousePointerClick,
    desc: "按钮、字段、选择器与滑块，覆盖输入到提交的完整路径。",
  },
  导航与展示: {
    icon: PanelsTopLeft,
    desc: "标签页、面包屑、分页、卡片、标签、表格与进度。",
  },
  反馈与浮层: {
    icon: BellRing,
    desc: "提示条、轻提示、对话框、工具提示与骨架屏。",
  },
};

export function iconForComponent(id) {
  return COMPONENT_ICONS[id] || Component;
}

export function groupMeta(group) {
  return GROUP_META[group] || { icon: Component, desc: "按用途归类的界面组件。" };
}

export function getComponentGroups(components) {
  const order = [];
  const map = new Map();
  for (const item of components) {
    if (!map.has(item.group)) {
      map.set(item.group, []);
      order.push(item.group);
    }
    map.get(item.group).push(item);
  }
  return order.map((name) => ({
    name,
    items: map.get(name),
    ...groupMeta(name),
  }));
}
