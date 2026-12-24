import { computed, readonly, ref } from "vue";
import { darkTokens, materials, palettes, tokens } from "../tokens.js";

const THEMES = ["aurora", "native"];
const MODES = ["light", "dark"];
const STORAGE_KEY = "aurora-glass-arco-theme";
const MODE_KEY = "aurora-glass-color-mode";
const theme = ref("aurora");
const mode = ref("light");
const paletteKey = value => `aurora-glass-palette-${value}`;
const choices = ref({ light: "aurora-light", dark: "aurora-dark" });
const paletteId = computed(() => choices.value[mode.value]);
const selectedPalette = computed(() => palettes.find(item => item.id === paletteId.value));
const activeTokens = computed(() => {
  const base = mode.value === "dark" ? { ...tokens, ...darkTokens } : tokens;
  return theme.value === "aurora" ? { ...base, ...selectedPalette.value.overrides } : base;
});
const activeMaterials = computed(() => materials.map(layer => ({
  ...layer,
  ...(mode.value === "dark" ? layer.dark : {}),
  shadow: activeTokens.value[`shadow-${layer.elevation}`],
})));
let initialized = false;

function applyTheme() {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme.value;
  document.documentElement.style.colorScheme = mode.value;
  if (mode.value === "dark") document.body.setAttribute("arco-theme", "dark");
  else document.body.removeAttribute("arco-theme");
  const custom = theme.value === "aurora" && !paletteId.value.startsWith("aurora-");
  if (custom) document.body.setAttribute("data-palette", paletteId.value);
  else document.body.removeAttribute("data-palette");
  const canvas = custom || mode.value === "dark" ? activeTokens.value["bg-ice"] : "#E8ECFF";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", canvas);
}

function initialChoice(param, key, choices) {
  if (typeof window === "undefined") return choices[0];
  const query = new URLSearchParams(window.location.search).get(param);
  if (choices.includes(query)) return query;
  try {
    const stored = window.localStorage.getItem(key);
    if (choices.includes(stored)) return stored;
  } catch {
    return choices[0];
  }
  return choices[0];
}

export function initTheme() {
  if (initialized) return theme.value;
  initialized = true;
  theme.value = initialChoice("theme", STORAGE_KEY, THEMES);
  mode.value = initialChoice("mode", MODE_KEY, MODES);
  for (const tone of MODES) {
    const ids = palettes.filter(item => item.mode === tone).map(item => item.id);
    choices.value[tone] = initialChoice("palette", paletteKey(tone), ids);
  }
  if (typeof window !== "undefined") {
    const query = new URLSearchParams(window.location.search);
    const preset = palettes.find(item => item.id === query.get("palette"));
    if (preset) {
      mode.value = preset.mode;
      if (query.get("theme") !== "native") theme.value = "aurora";
    }
  }
  applyTheme();
  return theme.value;
}

function saveChoices(entries) {
  applyTheme();
  try {
    for (const [key, value] of entries) window.localStorage.setItem(key, value);
  } catch {
    void 0;
  }
}

export function setTheme(value) {
  theme.value = THEMES.includes(value) ? value : "aurora";
  saveChoices([[STORAGE_KEY, theme.value]]);
}

export function setMode(value) {
  mode.value = MODES.includes(value) ? value : "light";
  saveChoices([[MODE_KEY, mode.value]]);
}

export function setPalette(id) {
  const preset = palettes.find(item => item.id === id);
  if (!preset) return;
  choices.value[preset.mode] = id;
  mode.value = preset.mode;
  theme.value = "aurora";
  saveChoices([[paletteKey(preset.mode), id], [MODE_KEY, preset.mode], [STORAGE_KEY, theme.value]]);
}

export function useTheme() {
  if (!initialized) initTheme();
  return {
    theme: readonly(theme),
    mode: readonly(mode),
    activeTokens,
    activeMaterials,
    palettes,
    paletteId,
    setPalette,
    setMode,
    toggleMode: () => setMode(mode.value === "dark" ? "light" : "dark"),
    setTheme,
    toggleTheme: () => setTheme(theme.value === "aurora" ? "native" : "aurora"),
  };
}
