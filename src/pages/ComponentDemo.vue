<script setup>
import { computed } from "vue";
import AlertDemo from "./demos/AlertDemo.vue";
import BreadcrumbDemo from "./demos/BreadcrumbDemo.vue";
import ButtonDemo from "./demos/ButtonDemo.vue";
import CardDemo from "./demos/CardDemo.vue";
import CheckboxDemo from "./demos/CheckboxDemo.vue";
import DialogDemo from "./demos/DialogDemo.vue";
import FallbackDemo from "./demos/FallbackDemo.vue";
import InputDemo from "./demos/InputDemo.vue";
import PaginationDemo from "./demos/PaginationDemo.vue";
import ProgressDemo from "./demos/ProgressDemo.vue";
import RadioDemo from "./demos/RadioDemo.vue";
import SelectDemo from "./demos/SelectDemo.vue";
import SkeletonDemo from "./demos/SkeletonDemo.vue";
import SliderDemo from "./demos/SliderDemo.vue";
import SwitchDemo from "./demos/SwitchDemo.vue";
import TableDemo from "./demos/TableDemo.vue";
import TabsDemo from "./demos/TabsDemo.vue";
import TagDemo from "./demos/TagDemo.vue";
import TextareaDemo from "./demos/TextareaDemo.vue";
import ToastDemo from "./demos/ToastDemo.vue";
import TooltipDemo from "./demos/TooltipDemo.vue";

const props = defineProps({
  id: { type: String, required: true },
});

const demoMap = {
  button: ButtonDemo,
  input: InputDemo,
  textarea: TextareaDemo,
  select: SelectDemo,
  radio: RadioDemo,
  checkbox: CheckboxDemo,
  switch: SwitchDemo,
  slider: SliderDemo,
  tabs: TabsDemo,
  breadcrumb: BreadcrumbDemo,
  pagination: PaginationDemo,
  card: CardDemo,
  tag: TagDemo,
  table: TableDemo,
  progress: ProgressDemo,
  alert: AlertDemo,
  toast: ToastDemo,
  dialog: DialogDemo,
  tooltip: TooltipDemo,
  skeleton: SkeletonDemo,
};

const activeDemo = computed(() => demoMap[props.id] || FallbackDemo);
const isKnownDemo = computed(() => Boolean(demoMap[props.id]));
</script>

<template>
  <component :is="activeDemo" :key="id" v-bind="isKnownDemo ? {} : { id }" />
</template>
