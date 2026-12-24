import { createApp } from "vue";
import {
  Alert, Breadcrumb, Button, Card, Checkbox, Collapse, DatePicker, Drawer, Dropdown, Empty,
  Form, Input, InputNumber, Layout, Menu, Modal, Pagination, Popover, Progress, Radio, Rate,
  Select, Skeleton, Slider, Steps, Switch, Table, Tabs, Tag, Textarea, Tooltip,
} from "@arco-design/web-vue";
import "@arco-design/web-vue/dist/arco.css";
import "./styles.css";
import "./arco-theme.css";
import App from "./App.vue";
import router from "./router.js";
import { cssText } from "./tokens.js";
import { initTheme } from "./shared/theme.js";

const systemStyles = document.createElement("style");
systemStyles.dataset.auroraTokens = "true";
systemStyles.textContent = cssText;
document.head.prepend(systemStyles);

initTheme();

const app = createApp(App).use(router);
for (const component of [
  Alert, Breadcrumb, Button, Card, Checkbox, Collapse, DatePicker, Drawer, Dropdown, Empty,
  Form, Input, InputNumber, Layout, Menu, Modal, Pagination, Popover, Progress, Radio, Rate,
  Select, Skeleton, Slider, Steps, Switch, Table, Tabs, Tag, Textarea, Tooltip,
]) app.use(component);
router.isReady().then(() => app.mount("#root"));
