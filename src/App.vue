<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ArrowRight,
  Blocks,
  BookOpenCheck,
  ChevronRight,
  Component,
  Download,
  Gem,
  Globe2,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Library,
  ListChecks,
  Menu,
  Palette,
  Search,
  Sparkles,
  Table2,
  Type as TypeIcon,
  Wand2,
  X,
} from "lucide-vue-next";
import { components, guide, tokens } from "./system.js";
import { isGradient, resolveTokenValue } from "./shared/ui.js";
import { getComponentGroups } from "./shared/icons.js";
import { useTheme } from "./shared/theme.js";
import { installOverlayFocus } from "./shared/focus.js";
import "./site-dark.css";

const route = useRoute();
const router = useRouter();
const { theme, setTheme, activeTokens, palettes, paletteId, setPalette } = useTheme();
const nativeOption = { value: "native", label: "Arco 原生", accent: "#165dff" };
const paletteOptions = ["light", "dark"].map((groupMode) => ({
  isGroup: true,
  label: groupMode === "light" ? "浅色" : "深色",
  options: palettes.filter((item) => item.mode === groupMode)
    .map(({ id, name, accent }) => ({ value: id, label: name, accent })),
}));
paletteOptions.unshift(nativeOption);
const paletteChoice = computed({
  get: () => theme.value === "native" ? "native" : paletteId.value,
  set: (value) => value === "native" ? setTheme("native") : setPalette(value),
});
const paletteAccent = computed(() => palettes.find(item => item.id === paletteChoice.value)?.accent ?? nativeOption.accent);
const viewportWidth = ref(window.innerWidth);
const drawer = computed(() => viewportWidth.value < 992);
const desktopCollapsed = ref(false);
const collapsed = computed(() => !drawer.value && desktopCollapsed.value);
const sidebarWidth = computed(() => collapsed.value ? 64 : drawer.value ? 264 : viewportWidth.value < 1200 ? 200 : 216);
const closeButtonRef = ref(null);
const navigationRef = ref(null);

const mobileOpen = ref(false);
const searchOpen = ref(false);
const scrolled = ref(false);
const query = ref("");
const activeIndex = ref(0);
const menuButtonRef = ref(null);
const searchInputRef = ref(null);
const searchTriggerRef = ref(null);
const mainContentRef = ref(null);
let stopOverlayFocus = null;

function toHref(path) {
  return `#${encodeURI(path)}`;
}

function groupPath(group) {
  return `/components/group/${group}`;
}

const FOUNDATION_ITEMS = [
  { path: "/foundations/color", label: "色彩", icon: Palette },
  { path: "/foundations/material", label: "材质", icon: Layers },
  { path: "/foundations/type", label: "排版", icon: TypeIcon },
  { path: "/foundations/layout", label: "间距布局", icon: LayoutGrid },
  { path: "/foundations/icon-motion", label: "图标与动效", icon: Sparkles },
];

const OVERVIEW_ITEM = { path: "/overview", label: "总览", icon: LayoutDashboard };

const TEMPLATE_ITEMS = [
  { path: "/templates/workbench", label: "AI 工作台", icon: Wand2 },
  { path: "/templates/business-table", label: "业务表格", icon: Table2 },
  { path: "/templates/brand", label: "品牌展示", icon: Gem },
];

const RESOURCE_ITEMS = [
  { path: "/resources/rules", label: "规则", icon: BookOpenCheck },
  { path: "/resources/checklist", label: "验收清单", icon: ListChecks },
  { path: "/resources/sources", label: "来源", icon: Globe2 },
  { path: "/resources/download", label: "下载", icon: Download },
];

const QUICK_LINKS = [
  { title: "总览 · 核心玻璃演示", sub: "Aurora Glass 极光玻璃", path: "/overview", icon: LayoutDashboard, type: "页面" },
  { title: "Arco 适配实验台", sub: "Vue 3 + Arco Vue · 主题实时切换", path: "/arco", icon: Blocks, type: "实验" },
  { title: "AI 工作台模板", sub: "场景模板 · studio 模式", path: "/templates/workbench", icon: Wand2, type: "模板" },
  { title: "业务表格模板", sub: "场景模板 · business 模式", path: "/templates/business-table", icon: Table2, type: "模板" },
  { title: "下载 AI 资源包", sub: "JSON / CSS / Arco 主题适配", path: "/resources/download", icon: Download, type: "资源" },
  { title: "按钮", sub: "操作与输入 · button", path: "/components/button", icon: Component, type: "组件" },
  { title: "输入框", sub: "操作与输入 · input", path: "/components/input", icon: Component, type: "组件" },
  { title: "表格", sub: "导航与展示 · table", path: "/components/table", icon: Table2, type: "组件" },
];

const PAGE_ITEMS = [
  ...QUICK_LINKS.filter((item) => !item.path.startsWith("/components/")),
  { title: "色彩 · 极光色板", sub: "规范 · 色彩变量与模式", path: "/foundations/color", icon: Palette, type: "规范", keywords: "color palette tokens 色板 变量" },
  { title: "材质 · 玻璃五层结构", sub: "规范 · G1–G4 预设与 CSS", path: "/foundations/material", icon: Layers, type: "规范", keywords: "glass material 材质 预设 g1 g2 g3 g4" },
  { title: "排版 · 字体与层级", sub: "规范 · 字体、字阶与变量", path: "/foundations/type", icon: TypeIcon, type: "规范", keywords: "type font 字体 字号 行高" },
  { title: "间距布局 · 响应式断点", sub: "规范 · 间距、圆角、控件高度与阴影", path: "/foundations/layout", icon: LayoutGrid, type: "规范", keywords: "layout spacing radius shadow 间距 圆角 布局 断点" },
  { title: "图标与动效", sub: "规范 · Lucide 线性图标与动效令牌", path: "/foundations/icon-motion", icon: Sparkles, type: "规范", keywords: "icon motion lucide 图标 动效 动画" },
  { title: "组件库 · 全部组件", sub: `按用途分组 · ${components.length} 个组件`, path: "/components", icon: Component, type: "组件", keywords: "components 组件库 组件总览" },
  { title: "品牌展示模板", sub: "场景模板 · brand 模式", path: "/templates/brand", icon: Gem, type: "模板", keywords: "brand 品牌 落地页 展示" },
  { title: "设计规则", sub: "AI 资源 · 原则、规则与流程", path: "/resources/rules", icon: BookOpenCheck, type: "资源", keywords: "rules principles flows 规则 原则 流程" },
  { title: "验收清单", sub: "AI 资源 · 交付前逐项核对", path: "/resources/checklist", icon: ListChecks, type: "资源", keywords: "checklist 验收 清单 检查" },
  { title: "参考来源", sub: "AI 资源 · 公开设计系统与标准", path: "/resources/sources", icon: Globe2, type: "资源", keywords: "sources 来源 参考" },
];

const componentGroups = getComponentGroups(components);
const menuGroups = [
  { title: "设计规范", items: FOUNDATION_ITEMS },
  { title: "组件", items: [
    { path: "/components", label: "组件库", icon: Component },
    { path: "/arco", label: "Arco 实验台", icon: Blocks },
  ] },
  { title: "场景模板", items: TEMPLATE_ITEMS },
  { title: "AI 资源", items: RESOURCE_ITEMS },
];
const menuItems = [OVERVIEW_ITEM, ...menuGroups.flatMap(group => group.items)];

function isColorToken(key) {
  return key !== "button-radius" && !/^(font|size|leading|weight|space|radius|control|shadow|motion|g[1-4])-/.test(key);
}

function tokenPage(key) {
  if (isColorToken(key)) return "color";
  if (/^(font|size|leading|weight)-/.test(key)) return "type";
  if (key.startsWith("motion-")) return "icon-motion";
  if (/^g[1-4]-/.test(key)) return "material";
  return "layout";
}

const detailComponent = computed(() => {
  if (route.name !== "component-detail") return null;
  return components.find((item) => item.id === route.params.id) || null;
});

const crumbs = computed(() => {
  const raw = route.path.split("/").filter(Boolean).map((segment) => {
    try {
      return decodeURIComponent(segment);
    } catch {
      return segment;
    }
  });
  const [seg0, seg1, seg2] = raw;
  if (!seg0 || seg0 === "overview") {
    return [{ label: "设计系统", to: "/overview" }, { label: "总览" }];
  }
  if (seg0 === "foundations") {
    const names = {
      color: "色彩",
      material: "材质",
      type: "排版",
      layout: "间距布局",
      "icon-motion": "图标与动效",
    };
    if (names[seg1]) {
      return [{ label: "设计系统", to: "/overview" }, { label: "设计规范" }, { label: names[seg1] }];
    }
  }
  if (seg0 === "components") {
    if (!seg1) {
      return [{ label: "设计系统", to: "/overview" }, { label: "组件" }, { label: "全部组件" }];
    }
    if (seg1 === "group" && seg2) {
      return [{ label: "设计系统", to: "/overview" }, { label: "组件", to: "/components" }, { label: seg2 }];
    }
    if (detailComponent.value) {
      return [
        { label: "设计系统", to: "/overview" },
        { label: "组件", to: "/components" },
        { label: detailComponent.value.group, to: groupPath(detailComponent.value.group) },
        { label: detailComponent.value.name },
      ];
    }
    if (componentGroups.some((group) => group.name === seg1)) {
      return [{ label: "设计系统", to: "/overview" }, { label: "组件", to: "/components" }, { label: seg1 }];
    }
  }
  if (seg0 === "templates") {
    const names = { workbench: "AI 工作台", "business-table": "业务表格", brand: "品牌展示" };
    if (names[seg1]) {
      return [{ label: "设计系统", to: "/overview" }, { label: "场景模板" }, { label: names[seg1] }];
    }
  }
  if (seg0 === "resources") {
    const names = { rules: "规则", checklist: "验收清单", sources: "来源", download: "下载" };
    if (names[seg1]) {
      return [{ label: "设计系统", to: "/overview" }, { label: "AI 资源" }, { label: names[seg1] }];
    }
  }
  if (seg0 === "arco") {
    return [{ label: "设计系统", to: "/overview" }, { label: "组件" }, { label: "Arco 实验台" }];
  }
  return [{ label: "设计系统", to: "/overview" }, { label: "未找到页面" }];
});

function navigate(to) {
  let target = String(to || "").replace(/^#/, "");
  if (!target.startsWith("/")) target = `/${target}`;
  mobileOpen.value = false;
  if (normalizePath(route.fullPath) === normalizePath(target)) return;
  router.push(target);
}

function normalizePath(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

const activePath = computed(() => route.path.startsWith("/components/")
  ? "/components"
  : normalizePath(route.path));

const searchIndex = computed(() => {
  const items = [];
  for (const item of PAGE_ITEMS) {
    items.push({ ...item, id: `page:${item.path}`, keywords: `${item.title} ${item.sub} ${item.keywords || ""}` });
  }
  for (const item of components) {
    items.push({
      id: `comp:${item.id}`,
      type: "组件",
      title: item.name,
      sub: `${item.group} · ${item.id}`,
      path: `/components/${item.id}`,
      icon: Component,
      keywords: `${item.id} ${item.name} ${item.group} ${item.use} ${item.vars.join(" ")}`,
    });
  }
  for (const item of Array.isArray(guide.materials) ? guide.materials : []) {
    items.push({
      id: `mat:${item.id}`,
      type: "材质",
      title: `${item.id} · ${item.name}`,
      sub: `填入 ${item.fill}% · 模糊 ${item.blur}px · 描边 ${item.border}%`,
      path: `/overview?material=${item.id}`,
      icon: Layers,
      keywords: `${item.id} ${item.name} ${item.use || ""} 材质 玻璃`,
    });
  }
  for (const [key, value] of Object.entries(activeTokens.value)) {
    const page = tokenPage(key);
    const resolved = String(resolveTokenValue(activeTokens.value, value));
    items.push({
      id: `token:${key}`,
      type: "变量",
      title: `--ag-${key}`,
      sub: resolved,
      path: `/foundations/${page}?focus=${encodeURIComponent(key)}`,
      icon: Palette,
      swatch: page === "color" ? resolved : undefined,
      keywords: `${key} ${value} ${resolved} ${page === "color" ? "色彩" : page} 变量 token`,
    });
  }
  const rules = Array.isArray(guide.rules) ? guide.rules : [];
  rules.forEach((rule, index) => {
    items.push({
      id: `rule:${index}`,
      type: "规则",
      title: `规则 ${index + 1}`,
      sub: rule,
      path: "/resources/rules",
      icon: BookOpenCheck,
      keywords: `规则 ${rule}`,
    });
  });
  return items;
});

const searchResults = computed(() => {
  const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return searchIndex.value
    .filter((item) => {
      const haystack = `${item.title} ${item.sub} ${item.keywords}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    })
    .slice(0, 40);
});

const visibleItems = computed(() => (query.value.trim() ? searchResults.value : QUICK_LINKS));

function swatchStyle(value) {
  return isGradient(value) ? { backgroundImage: value } : { backgroundColor: value };
}

function focusSearch() {
  nextTick(() => {
    const instance = searchInputRef.value;
    const element = instance?.$el?.querySelector?.("input") || instance?.$el || instance;
    element?.focus?.();
  });
}

function openSearch() {
  query.value = "";
  activeIndex.value = 0;
  searchOpen.value = true;
}

function closeSearch(restore = true) {
  searchOpen.value = false;
  if (restore) {
    nextTick(() => {
      const instance = searchTriggerRef.value;
      const element = instance?.$el || instance;
      element?.focus?.({ preventScroll: true });
    });
  }
}

function openSearchItem(item) {
  if (!item) return;
  searchOpen.value = false;
  query.value = "";
  navigate(item.path);
}

function onSearchKeydown(event) {
  if (!visibleItems.value.length || event.isComposing) return;
  if (event.key === "Enter" && event.target instanceof HTMLElement && event.target.closest("button")) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    activeIndex.value = (activeIndex.value + 1) % visibleItems.value.length;
    scrollActiveItem();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    activeIndex.value = (activeIndex.value - 1 + visibleItems.value.length) % visibleItems.value.length;
    scrollActiveItem();
  } else if (event.key === "Enter") {
    event.preventDefault();
    const item = visibleItems.value[Math.min(activeIndex.value, visibleItems.value.length - 1)];
    if (item) openSearchItem(item);
  }
}

function scrollActiveItem() {
  nextTick(() => {
    const element = document.getElementById(`palette-item-${activeIndex.value}`);
    element?.scrollIntoView({ block: "nearest" });
  });
}

function focusMain() {
  nextTick(() => {
    mainContentRef.value?.focus();
    mainContentRef.value?.scrollIntoView({ block: "start" });
  });
}

function onPaletteKeydown(event) {
  if (event.key !== "Tab") {
    onSearchKeydown(event);
    return;
  }
  const focusable = [...event.currentTarget.querySelectorAll("input, button:not([disabled])")];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function onGlobalKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    if (!searchOpen.value && document.querySelector(".arco-modal, .arco-drawer")?.getClientRects().length) return;
    event.preventDefault();
    if (searchOpen.value) closeSearch();
    else {
      if (mobileOpen.value) mobileOpen.value = false;
      openSearch();
    }
  } else if (event.key === "Escape" && searchOpen.value) {
    closeSearch();
  } else if (event.key === "Escape" && mobileOpen.value && !event.defaultPrevented) {
    closeMobile(true);
  }
}

function closeMobile(restoreFocus = false) {
  mobileOpen.value = false;
  if (restoreFocus) nextTick(() => menuButtonRef.value?.focus?.({ preventScroll: true }));
}

function syncMenuTrigger() {
  const trigger = navigationRef.value?.querySelector(".arco-menu-collapse-button");
  if (!trigger) return;
  const label = collapsed.value ? "展开导航" : "收起导航";
  trigger.setAttribute("role", "button");
  trigger.setAttribute("tabindex", "0");
  trigger.setAttribute("aria-controls", "studio-nav");
  trigger.setAttribute("aria-expanded", String(!collapsed.value));
  trigger.setAttribute("aria-label", label);
  trigger.setAttribute("title", label);
}

function onNavigationKeydown(event) {
  const trigger = event.target instanceof Element ? event.target.closest(".arco-menu-collapse-button") : null;
  if (!trigger || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  if (!event.repeat) trigger.click();
}

watch(query, () => {
  activeIndex.value = 0;
});

watch(searchOpen, (open) => {
  if (open) focusSearch();
});

watch(
  () => route.path,
  () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    searchOpen.value = false;
    mobileOpen.value = false;
  },
  { flush: "post" },
);

watch(
  () => [route.name, route.path, crumbs.value.length],
  () => {
    const current = crumbs.value[crumbs.value.length - 1];
    document.title = `${current ? current.label : "总览"} · Aurora Glass 极光玻璃`;
  },
  { immediate: true },
);

function onResize() {
  viewportWidth.value = window.innerWidth;
  if (!drawer.value) mobileOpen.value = false;
}

function syncTopbarScroll() {
  const active = window.scrollY > 8;
  if (scrolled.value !== active) scrolled.value = active;
}

function revealActiveItem() {
  if (drawer.value && !mobileOpen.value) return;
  navigationRef.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

watch([activePath, mobileOpen, drawer, collapsed], revealActiveItem, { flush: "post" });
watch([collapsed, drawer], syncMenuTrigger, { flush: "post" });

watch(mobileOpen, (open) => {
  if (open) closeButtonRef.value?.focus({ preventScroll: true });
}, { flush: "post" });

onMounted(() => {
  revealActiveItem();
  syncMenuTrigger();
  syncTopbarScroll();
  stopOverlayFocus = installOverlayFocus();
  window.addEventListener("keydown", onGlobalKeydown);
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", syncTopbarScroll, { passive: true });
});

onBeforeUnmount(() => {
  stopOverlayFocus?.();
  window.removeEventListener("keydown", onGlobalKeydown);
  window.removeEventListener("resize", onResize);
  window.removeEventListener("scroll", syncTopbarScroll);
});
</script>

<template>
  <div class="app-bg" aria-hidden="true">
    <span class="orb orb-1" />
    <span class="orb orb-2" />
    <span class="orb orb-3" />
    <span class="orb orb-4" />
  </div>
  <a class="skip-link" href="#main-content" @click.prevent="focusMain">跳到主要内容</a>

  <a-layout-sider id="studio-sidebar" class="sidebar" :width="sidebarWidth" hide-trigger
    :class="{ 'is-open': mobileOpen, 'is-collapsed': collapsed }" :inert="drawer && !mobileOpen" aria-label="主导航">
    <div class="sidebar-top">
      <a class="brand" href="#/overview" aria-label="Aurora Glass 总览" @click.prevent="navigate('/overview')">
        <span class="brand-mark">
          <Sparkles :size="19" :stroke-width="2.1" />
        </span>
        <span v-if="!collapsed" class="brand-text">
          <strong>Aurora Glass</strong>
        </span>
      </a>
      <button
        type="button"
        ref="closeButtonRef"
        class="icon-btn sidebar-close"
        aria-label="关闭导航"
        @click="closeMobile(true)"
      >
        <X :size="18" />
      </button>
    </div>

    <nav id="studio-nav" ref="navigationRef" class="sidebar-nav" :class="{ 'has-collapse-button': !drawer }"
      aria-label="设计系统目录" @keydown="onNavigationKeydown">
      <a-menu :level-indent="0" :selected-keys="[activePath]" :collapsed="collapsed"
        :show-collapse-button="!drawer" breakpoint="xl" @update:collapsed="desktopCollapsed = $event"
        @menu-item-click="navigate">
        <template v-if="collapsed">
          <a-menu-item v-for="item in menuItems" :key="item.path" role="link" tabindex="0" :aria-label="item.label"
            :aria-current="activePath === item.path ? 'page' : undefined" @keydown.enter.prevent="navigate(item.path)">
            <template #icon><component :is="item.icon" :size="16" :stroke-width="1.8" aria-hidden="true" /></template>
            {{ item.label }}
          </a-menu-item>
        </template>
        <template v-else>
          <a-menu-item key="/overview">
            <template #icon><LayoutDashboard :size="16" :stroke-width="1.8" aria-hidden="true" /></template>
            <a class="nav-item" href="#/overview" :aria-current="activePath === '/overview' ? 'page' : undefined" @click.prevent>总览</a>
          </a-menu-item>
          <a-menu-item-group v-for="group in menuGroups" :key="group.title" :title="group.title">
            <a-menu-item v-for="item in group.items" :key="item.path">
              <template #icon><component :is="item.icon" :size="16" :stroke-width="1.8" aria-hidden="true" /></template>
              <a class="nav-item" :href="toHref(item.path)" :aria-current="activePath === item.path ? 'page' : undefined" @click.prevent>{{ item.label }}</a>
            </a-menu-item>
          </a-menu-item-group>
        </template>
      </a-menu>
    </nav>
  </a-layout-sider>

  <button
    v-if="mobileOpen"
    type="button"
    class="sidebar-backdrop"
    aria-label="关闭导航遮罩"
    tabindex="-1"
    @click="closeMobile(true)"
  />

  <div class="main-col" :class="{ 'nav-collapsed': collapsed }" :inert="mobileOpen">
    <header class="topbar" :class="{ 'is-scrolled': scrolled }">
      <div class="topbar-left">
        <button
          ref="menuButtonRef"
          type="button"
          class="icon-btn menu-btn"
          aria-label="打开导航"
          :aria-expanded="mobileOpen"
          aria-controls="studio-sidebar"
          @click="mobileOpen = true"
        >
          <Menu :size="19" />
        </button>
        <nav class="topbar-crumbs" aria-label="面包屑">
          <ol>
            <li v-for="(crumb, index) in crumbs" :key="`${crumb.label}-${index}`">
              <span v-if="index === crumbs.length - 1" aria-current="page">{{ crumb.label }}</span>
              <a
                v-else-if="crumb.to"
                :href="toHref(crumb.to)"
                @click.prevent="navigate(crumb.to)"
              >{{ crumb.label }}</a>
              <span v-else class="crumb-plain">{{ crumb.label }}</span>
              <ChevronRight v-if="index < crumbs.length - 1" :size="13" aria-hidden="true" />
            </li>
          </ol>
        </nav>
      </div>

      <div class="topbar-right">
        <button
          ref="searchTriggerRef"
          type="button"
          class="topbar-search"
          aria-label="搜索组件、变量与规则"
          aria-haspopup="dialog"
          @click="openSearch"
        >
          <Search :size="15" aria-hidden="true" />
          <span class="topbar-search-text">搜索组件、变量、规则…</span>
          <kbd>⌘K</kbd>
        </button>
        <a-select
          v-model="paletteChoice"
          class="topbar-palette"
          popup-container=".topbar"
          size="large"
          :options="paletteOptions"
          aria-label="配色"
        >
          <template #prefix>
            <i class="palette-dot" :style="{ backgroundColor: paletteAccent }" aria-hidden="true" />
          </template>
          <template #option="{ data }">
            <span class="palette-choice">
              <i class="palette-dot" :style="{ backgroundColor: data.accent }" aria-hidden="true" />{{ data.label }}
            </span>
          </template>
        </a-select>
      </div>
    </header>

    <main id="main-content" ref="mainContentRef" class="main-content" :data-page="route.path" tabindex="-1">
      <div class="page-container">
        <router-view />
      </div>
    </main>
  </div>

  <div
    v-if="searchOpen"
    class="palette-backdrop"
    @mousedown.self="closeSearch()"
  >
    <div
      class="palette"
      role="dialog"
      aria-modal="true"
      aria-label="搜索设计系统"
      @keydown="onPaletteKeydown"
    >
      <div class="palette-head">
        <Search :size="18" aria-hidden="true" />
        <a-input
          ref="searchInputRef"
          v-model="query"
          class="palette-input"
          placeholder="搜索组件、变量、材质或规则…"
          aria-label="搜索内容"
          aria-controls="palette-results"
          :aria-activedescendant="visibleItems[activeIndex] ? `palette-item-${activeIndex}` : undefined"
          allow-clear
        />
        <button type="button" class="palette-esc" @click="closeSearch()">
          <kbd>Esc</kbd>
        </button>
      </div>

      <div id="palette-results" class="palette-body" role="listbox" aria-label="搜索结果">
        <div v-if="!query.trim()" class="palette-section-label">快捷入口</div>
        <div v-else class="palette-section-label">
          {{ searchResults.length > 0 ? `找到 ${searchResults.length} 项匹配` : "搜索结果" }}
        </div>
        <div v-if="visibleItems.length === 0" class="palette-empty">
          <span class="icon-bubble">
            <Search :size="18" />
          </span>
          <strong>没有找到「{{ query.trim() }}」</strong>
          <p>试试搜索 button、G2、模糊、色彩变量或「验收」。</p>
        </div>
        <template v-else>
          <button
            v-for="(item, index) in visibleItems"
            :id="`palette-item-${index}`"
            :key="item.id || item.path"
            type="button"
            role="option"
            :aria-selected="index === activeIndex"
            class="palette-item"
            :class="{ 'is-active': index === activeIndex }"
            @mouseenter="activeIndex = index"
            @click="openSearchItem(item)"
          >
            <span v-if="item.swatch" class="palette-swatch" :style="swatchStyle(item.swatch)" />
            <span v-else class="palette-icon">
              <component :is="item.icon || ArrowRight" :size="16" :stroke-width="1.8" />
            </span>
            <span class="palette-item-copy">
              <strong>{{ item.title }}</strong>
              <small>{{ item.sub }}</small>
            </span>
            <span v-if="item.type" class="palette-type">{{ item.type }}</span>
            <ArrowRight :size="14" class="palette-arrow" aria-hidden="true" />
          </button>
        </template>
      </div>

      <div class="palette-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
        <span><kbd>↵</kbd> 打开</span>
        <span><kbd>Esc</kbd> 关闭</span>
        <span class="palette-foot-right">
          <Library :size="13" /> {{ components.length }} 组件 · {{ Object.keys(tokens).length }} 变量已索引
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.topbar-right :deep(.topbar-palette) {
  width: 160px;
  flex: none;
}

.palette-choice {
  display: flex;
  align-items: center;
  gap: var(--ag-space-8);
}

.palette-dot {
  display: inline-block;
  flex: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--ag-line-soft);
}

.palette-input {
  flex: 1;
  min-width: 0;
}

.palette-input :deep(.arco-input-wrapper) {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  padding-left: 0;
  padding-right: 0;
}

.palette-input :deep(.arco-input) {
  color: var(--ag-text-body);
}

</style>
