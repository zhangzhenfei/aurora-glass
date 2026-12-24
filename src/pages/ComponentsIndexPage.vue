<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-vue-next";
import { components } from "../system.js";
import { getComponentGroups, iconForComponent } from "../shared/icons.js";
import PageHead from "../shared/PageHead.vue";
import SpotlightTilt from "../shared/SpotlightTilt.vue";

const props = defineProps({
  group: { type: String, default: "" },
});

const route = useRoute();
const router = useRouter();
const groups = getComponentGroups(components);

function decodeSegment(value) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return "";
  try {
    return decodeURIComponent(String(raw));
  } catch {
    return String(raw);
  }
}

const activeGroup = computed(() => {
  const value = decodeSegment(props.group || route.params.group || "");
  return groups.some((group) => group.name === value) ? value : "";
});

const visibleGroups = computed(() =>
  activeGroup.value ? groups.filter((group) => group.name === activeGroup.value) : groups,
);

function groupLocation(name) {
  return name
    ? { name: "components-group", params: { group: name } }
    : { name: "components-index" };
}

function groupHref(name) {
  return router.resolve(groupLocation(name)).href;
}

function goGroup(name) {
  router.push(groupLocation(name));
}

function componentHref(id) {
  return router.resolve({ name: "component-detail", params: { id } }).href;
}

function goComponent(id) {
  router.push({ name: "component-detail", params: { id } });
}
</script>

<template>
  <div class="page-stack components-index-page">
    <PageHead
      title="极光组件库"
      :badge="`${components.length} 个组件`"
      description="按用途分为操作与输入、导航与展示、反馈与浮层三组。每个组件都提供真实 Arco Vue 交互、状态、键盘规范与可复制示例。"
    >
      <template #eyebrow>
        <Sparkles :size="13" /> COMPONENTS · 组件库
      </template>
    </PageHead>

    <div class="filter-bar">
      <nav class="group-tabs" aria-label="组件分组">
        <a
          class="group-tab"
          :class="{ 'is-active': activeGroup === '' }"
          :href="groupHref('')"
          :aria-current="activeGroup === '' ? 'page' : undefined"
          @click.prevent="goGroup('')"
        >
          全部 <span>{{ components.length }}</span>
        </a>
        <a
          v-for="group in groups"
          :key="group.name"
          class="group-tab"
          :class="{ 'is-active': activeGroup === group.name }"
          :href="groupHref(group.name)"
          :aria-current="activeGroup === group.name ? 'page' : undefined"
          @click.prevent="goGroup(group.name)"
        >
          <component :is="group.icon" :size="15" /> {{ group.name }}
          <span>{{ group.items.length }}</span>
        </a>
      </nav>
      <span class="filter-count">按用途分组 · {{ groups.length }} 组</span>
    </div>

    <section
      v-for="group in visibleGroups"
      :key="group.name"
      class="component-group"
      :aria-label="group.name"
    >
      <div class="group-head">
        <span class="icon-bubble">
          <component :is="group.icon" :size="18" />
        </span>
        <div>
          <h2>{{ group.name }}</h2>
          <p>{{ group.desc }}</p>
          <span class="group-count">{{ group.items.length }} 个组件</span>
        </div>
      </div>
      <div class="component-grid">
        <SpotlightTilt
          v-for="item in group.items"
          :key="item.id"
          as="a"
          :max-tilt="0"
          :lift="1"
          :focus-effect="false"
          :href="componentHref(item.id)"
          class="component-card g-card"
          :aria-label="`查看 ${item.name} 组件示例`"
          @click.prevent="goComponent(item.id)"
        >
          <div class="component-card-head">
            <span class="component-icon">
              <component :is="iconForComponent(item.id)" :size="19" :stroke-width="1.8" />
            </span>
            <div class="component-card-title">
              <strong>{{ item.name }}</strong>
              <code>{{ item.id }}</code>
            </div>
            <ArrowUpRight :size="17" class="component-card-arrow" aria-hidden="true" />
          </div>
          <p class="component-card-use">{{ item.use }}</p>
          <div class="component-card-tags">
            <span v-for="state in item.states.slice(0, 3)" :key="state" class="pill">
              {{ state }}
            </span>
            <span v-if="item.states.length > 3" class="pill pill-ghost">
              +{{ item.states.length - 3 }}
            </span>
          </div>
          <div class="component-card-foot">
            <span>{{ item.vars.length }} 个关联变量</span>
            <span class="sample-go">
              查看示例 <ArrowRight :size="13" />
            </span>
          </div>
        </SpotlightTilt>
      </div>
    </section>
  </div>
</template>

<style scoped>
.components-index-page :deep(.component-card) {
  color: inherit;
}

.components-index-page .group-tab {
  transition: color 140ms ease, background 140ms ease, transform 140ms ease;
}

.components-index-page .group-count {
  display: block;
  margin-top: var(--ag-space-4);
  color: var(--ag-text-muted, #52607a);
  font-size: var(--ag-size-small);
  line-height: 1.5;
}

@media (max-width: 575px) {
  .components-index-page .group-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
  }

  .components-index-page .group-tab {
    gap: var(--ag-space-4);
    min-width: 0;
    padding-inline: var(--ag-space-8);
  }

  .components-index-page .group-tab span {
    flex: none;
    margin-left: auto;
  }
}
</style>
