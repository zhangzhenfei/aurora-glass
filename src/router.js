import { createRouter, createWebHashHistory } from "vue-router";
import { components } from "./system.js";

const OverviewPage = () => import("./pages/OverviewPage.vue");
const FoundationsPage = () => import("./pages/FoundationsPage.vue");
const ComponentsIndexPage = () => import("./pages/ComponentsIndexPage.vue");
const ComponentDetailPage = () => import("./pages/ComponentDetailPage.vue");
const WorkbenchPage = () => import("./pages/WorkbenchPage.vue");
const BusinessTablePage = () => import("./pages/BusinessTablePage.vue");
const BrandPage = () => import("./pages/BrandPage.vue");
const ArcoLabPage = () => import("./pages/ArcoLabPage.vue");
const RulesPage = () => import("./pages/RulesPage.vue");
const ChecklistPage = () => import("./pages/ChecklistPage.vue");
const SourcesPage = () => import("./pages/SourcesPage.vue");
const DownloadPage = () => import("./pages/DownloadPage.vue");
const NotFoundPage = () => import("./pages/NotFoundPage.vue");

const componentGroups = new Set(components.map((item) => item.group));
const foundationSections = new Set(["color", "material", "type", "layout", "icon-motion"]);

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", redirect: "/overview" },
    { path: "/overview", name: "overview", component: OverviewPage },
    { path: "/foundations/:section", name: "foundation", component: FoundationsPage, props: true },
    { path: "/components", name: "components-index", component: ComponentsIndexPage },
    { path: "/components/group/:group", name: "components-group", component: ComponentsIndexPage, props: true },
    {
      path: "/components/:id",
      name: "component-detail",
      component: ComponentDetailPage,
      props: true,
    },
    { path: "/arco", name: "arco", component: ArcoLabPage },
    { path: "/templates/workbench", name: "workbench", component: WorkbenchPage },
    { path: "/templates/business-table", name: "business-table", component: BusinessTablePage },
    { path: "/templates/brand", name: "brand", component: BrandPage },
    { path: "/resources/rules", name: "rules", component: RulesPage },
    { path: "/resources/checklist", name: "checklist", component: ChecklistPage },
    { path: "/resources/sources", name: "sources", component: SourcesPage },
    { path: "/resources/download", name: "download", component: DownloadPage },
    { path: "/:pathMatch(.*)*", name: "not-found", component: NotFoundPage },
  ],
});

router.beforeEach((to) => {
  const pathMatch = (segments) => ({
    name: "not-found",
    params: { pathMatch: segments.map(String) },
    replace: true,
  });
  if (to.name === "foundation" && !foundationSections.has(String(to.params.section))) {
    return pathMatch(["foundations", to.params.section]);
  }
  if (to.name === "components-group" && !componentGroups.has(String(to.params.group))) {
    return pathMatch(["components", "group", to.params.group]);
  }
  if (to.name === "component-detail") {
    const id = String(to.params.id);
    if (components.some((item) => item.id === id)) return true;
    if (componentGroups.has(id)) {
      return { name: "components-group", params: { group: id }, replace: true };
    }
    return pathMatch(["components", id]);
  }
  return true;
});

export default router;
