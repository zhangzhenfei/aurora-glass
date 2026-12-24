const palette = {
  'bg-ice': '#F5F6F8', 'bg-blue': '#D6E7FD', 'bg-lilac': '#DBDCFA', 'bg-field': '#F2F3F5', panel: '#FFFFFF',
  'bg-hover': '#E8EAEE', 'border-soft': '#DDE0E5', 'glass-saturation': '115%', 'highlight': 'rgba(255,255,255,.4)',
  'brand-blue': '#5D6EFC', 'brand-purple': '#9E7DFB', 'brand-soft': '#9181DE',
  'text-primary': '#23272F', 'text-body': '#2C333E', 'text-secondary': '#404956', 'text-muted': '#515B69', 'text-disabled': '#A9AEB8', 'text-on-action': '#FFFFFF',
  'action-blue': '#3856CC', 'action-purple': '#7042D4', focus: '#3247B0', line: '#737F9A',
  success: '#08634C', warning: '#864400', danger: '#AC2247', info: '#254AA9',
}

const shadows = {
  'shadow-0': 'none',
  'shadow-1': '0 2px 8px rgba(80,100,180,.06)',
  'shadow-2': '0 4px 16px rgba(80,100,180,.08)',
  'shadow-3': '0 8px 32px rgba(80,100,180,.12)',
  'shadow-4': '0 16px 48px rgba(80,100,180,.18)',
  'shadow-glow': '0 4px 18px rgba(105,110,255,.28)',
}

export const materials = [
  { id: 'G1', name: '外层容器', fill: 44, border: 60, dark: { fill: 58, border: 12 }, blur: 28, radius: 24, elevation: 3, use: '工作区外壳。只承载分区，深色图片上另加阅读底。' },
  { id: 'G2', name: '内容面板', fill: 76, border: 50, dark: { fill: 87, border: 10 }, blur: 20, radius: 16, elevation: 2, use: '生成区、设置卡片和短内容。重复列表共用一个面板。' },
  { id: 'G3', name: '操作组件', fill: 88, border: 40, dark: { fill: 92, border: 14 }, blur: 12, radius: 10, elevation: 1, use: '输入、选择和工具栏。嵌入面板时优先沿用填充，省去再次模糊。' },
  { id: 'G4', name: '悬浮弹窗', fill: 94, border: 55, dark: { fill: 96, border: 16 }, blur: 28, radius: 20, elevation: 4, use: '模态确认和浮层。遮罩隔开背景，长文改用不透明底。' },
].map(layer => ({ ...layer, shadow: shadows[`shadow-${layer.elevation}`] }))

// Arco Design Vue 2.59: h1–h6, body, small and the monospace fallback.
const fontSans = 'Inter, "-apple-system", BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "noto sans", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif'
const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'

// Headings follow Arco's 36/32/28/24/20/16 scale. Display and data are Aurora's two additions.
export const typeScale = {
  display: [48, 56, 700], headline: [36, 44, 500], title: [32, 40, 500],
  subtitle: [28, 36, 500], heading: [24, 32, 500], section: [20, 28, 500],
  subheading: [16, 24, 500], body: [14, 22, 400], compact: [13, 21, 400],
  small: [12, 18, 400], data: [32, 40, 600],
}

const typeTokens = Object.fromEntries(Object.entries(typeScale).flatMap(([name, [size, height, weight]]) => [
  [`size-${name}`, `${size}px`], [`leading-${name}`, `${height}px`], [`weight-${name}`, String(weight)],
]))

const surfaces = Object.fromEntries(materials.flatMap(layer => {
  const key = layer.id.toLowerCase()
  return [
    [`${key}-blur`, `${layer.blur}px`], [`${key}-radius`, `${layer.radius}px`],
  ]
}))

function auroraCanvas(sky, halo, ice, dark = false) {
  const highlight = dark ? '#242937' : '#ffffff'
  const base = dark ? ['#1C1E26', '#171719', '#201F28', '#171719'] : ['#f2f5ff', '#e5ebff', '#e8e5ff', '#f0f2ff']
  return [
    `radial-gradient(1000px 640px at 12% -6%, ${highlight}, transparent 60%)`,
    `radial-gradient(920px 680px at 92% 2%, rgba(${channels(sky)},.96), transparent 62%)`,
    `radial-gradient(940px 760px at 80% 94%, rgba(${channels(halo)},.86), transparent 64%)`,
    `radial-gradient(760px 560px at 2% 80%, rgba(${channels(ice)},.86), transparent 64%)`,
    `linear-gradient(148deg, ${base[0]}, ${base[1]} 44%, ${base[2]} 78%, ${base[3]})`,
  ].join(', ')
}

export const tokens = {
  ...palette, ...shadows, ...typeTokens, ...surfaces, ...materialTokens({ ...palette, ...shadows }, false),
  'gradient-canvas': auroraCanvas('#C8D6FF', '#D6C9FF', '#C5E3FF'),
  'gradient-action': 'linear-gradient(110deg, var(--ag-action-purple), var(--ag-action-blue))',
  'gradient-brand': 'linear-gradient(110deg, var(--ag-brand-purple), var(--ag-brand-blue))',
  'font-sans': fontSans,
  'font-mono': fontMono,
  // 4/8/16/24 are Arco Space presets; 32/48 are reserved for page-level composition.
  ...Object.fromEntries([4, 8, 16, 24, 32, 48].map(size => [`space-${size}`, `${size}px`])),
  'radius-xs': '6px', 'radius-sm': '8px', 'radius-md': '12px', 'radius-lg': '16px',
  'radius-xl': '20px', 'radius-2xl': '24px', 'radius-full': '999px',
  'motion-fast': '100ms', 'motion-base': '180ms', 'motion-lift': '200ms', 'motion-enter': '260ms',
  'motion-ease': 'cubic-bezier(.22,1,.36,1)',
  'motion-reveal': '420ms', 'motion-return': '520ms', 'motion-stagger': '36ms',
  'motion-spring': 'cubic-bezier(.2,1.32,.36,1)',
  'button-bg': 'var(--ag-gradient-action)', 'button-text': 'var(--ag-text-on-action)',
  'shadow-action': 'var(--ag-shadow-glow)', 'shadow-hover': 'var(--ag-shadow-3)', 'shadow-danger': 'var(--ag-shadow-1)',
  'button-radius': 'var(--ag-radius-md)', 'field-bg': 'var(--ag-bg-field)',
  'field-border': 'var(--ag-line)', 'overlay-scrim': 'rgba(20,35,63,.34)',
}

function channels(hex) {
  return hex.slice(1).match(/../g).map(pair => parseInt(pair, 16))
}

function mix(base, tint, weight) {
  const target = channels(tint)
  return '#' + channels(base).map((value, index) => Math.round(value + (target[index] - value) * weight).toString(16).padStart(2, '0')).join('')
}

export function glassColors(fill, border, dark, colors = dark ? darkTokens : tokens) {
  const panel = channels(colors.panel)
  if (!dark) return { fill: `rgba(${panel},${fill / 100})`, edge: `rgba(255,255,255,${border / 100})` }
  const accent = channels(colors['brand-purple'])
  return {
    fill: `linear-gradient(142deg,rgba(255,255,255,.024),transparent 58%,rgba(${accent},.02)),rgba(${panel},${fill / 100})`,
    edge: `rgba(255,255,255,${border / 100})`,
  }
}

function materialTokens(colors, dark) {
  return Object.fromEntries(materials.flatMap(layer => {
    const key = layer.id.toLowerCase()
    const preset = dark ? layer.dark : layer
    const { fill, edge } = glassColors(preset.fill, preset.border, dark, colors)
    const depth = `inset 0 1px 0 ${colors.highlight}, ${colors[`shadow-${layer.elevation}`]}`
    return [[`${key}-fill`, fill], [`${key}-border`, edge], [`${key}-shadow`, depth]]
  }))
}

const smoked = {
  'bg-ice': '#171719', 'bg-blue': '#1A2432', 'bg-lilac': '#28233B', 'bg-field': '#2B2B2F', panel: '#212124',
  'bg-hover': '#35353A', 'border-soft': '#424249', 'glass-saturation': '108%', 'highlight': 'rgba(255,255,255,.03)',
  'text-primary': '#F3F4F6', 'text-body': '#E2E3E6', 'text-secondary': '#C2C5CB', 'text-muted': '#AAAFB8', 'text-disabled': '#737680',
  'brand-blue': '#6AAEEC', 'brand-purple': '#8D71F6', 'brand-soft': '#B0BAFF',
  'action-blue': '#B5BAFF', 'action-purple': '#DFCFFF', focus: '#BDC9FF', line: '#86899C',
  success: '#76E2C2', warning: '#FFD18F', danger: '#FF9FB6', info: '#A5C6FF',
  'shadow-1': '0 2px 8px rgba(0,0,0,.08)',
  'shadow-2': '0 6px 24px rgba(0,0,0,.12)',
  'shadow-3': '0 10px 32px rgba(0,0,0,.16)',
  'shadow-4': '0 16px 44px rgba(0,0,0,.24)',
  'gradient-canvas': auroraCanvas('#28233B', '#39315F', '#1C3853', true),
  'gradient-brand': tokens['gradient-brand'],
  'gradient-action': 'linear-gradient(115deg, #7954DD, #485CDC)',
  'shadow-action': 'none', 'shadow-hover': 'none', 'shadow-danger': 'none',
  'button-bg': tokens['button-bg'], 'field-bg': tokens['field-bg'], 'field-border': tokens['field-border'],
  'overlay-scrim': 'rgba(5,6,10,.65)',
}

export const darkTokens = { ...smoked, ...materialTokens(smoked, true) }

function workbenchPalette(id, name, accent, iceLight, haloLight, text, secondary, action, start, end) {
  const dark = id.endsWith('dark')
  const base = dark ? smoked : tokens
  const canvas = base['bg-ice']
  const panel = base.panel
  const colors = {
    panel, 'bg-ice': canvas, 'bg-field': base['bg-field'],
    'bg-blue': iceLight, 'bg-lilac': haloLight,
    'brand-blue': accent, 'brand-purple': secondary, 'brand-soft': mix(accent, secondary, .5),
    'text-primary': mix(base['text-primary'], text, .1),
    'text-body': mix(base['text-body'], text, .1),
    'action-blue': action, 'action-purple': dark ? mix(action, '#FFFFFF', .18) : start,
    focus: action, line: mix(panel, text, .6),
    'gradient-canvas': dark
      ? auroraCanvas(haloLight, mix(haloLight, secondary, .22), mix(iceLight, accent, .16), true)
      : auroraCanvas(mix(iceLight, accent, .12), mix(haloLight, secondary, .16), iceLight),
    'gradient-brand': tokens['gradient-brand'],
    'gradient-action': `linear-gradient(115deg, ${start}, ${end})`,
    'shadow-glow': `0 4px 18px rgba(${channels(accent)},.25)`,
    'button-bg': tokens['button-bg'], 'field-bg': tokens['field-bg'], 'field-border': tokens['field-border'],
  }
  return { id, name, accent, canvas, panel, mode: dark ? 'dark' : 'light', overrides: { ...colors, ...materialTokens({ ...base, ...colors }, dark) } }
}

export const palettes = [
  { id: 'aurora-light', name: '极光玻璃', mode: 'light', accent: tokens['brand-blue'], canvas: tokens['bg-ice'], panel: tokens.panel, overrides: {} },
  workbenchPalette('light', '琥珀浅色', '#B87727', '#FBEAC9', '#F8DCD5', '#282722', '#DEAA66', '#854C0E', '#8D4F0F', '#7E460C'),
  workbenchPalette('slate-light', '云朵舞者', '#BCA49A', '#F3E4DB', '#E3DDF6', '#322F2A', '#B394A2', '#745044', '#81594E', '#745365'),
  workbenchPalette('ocean-light', '晴空碧海', '#3879A8', '#CAEAF8', '#D0E1FE', '#1B2632', '#55ACB9', '#245F8D', '#216B83', '#305E9A'),
  workbenchPalette('forest-light', '森息晨光', '#497853', '#CBF0E2', '#D1E8F5', '#273529', '#97B36C', '#35613E', '#506C32', '#28624B'),
  { id: 'aurora-dark', name: '极夜烟熏玻璃', mode: 'dark', accent: smoked['brand-purple'], canvas: smoked['bg-ice'], panel: smoked.panel, overrides: {} },
  workbenchPalette('dark', '琥珀深色', '#F5B544', '#1E2331', '#39252A', '#E7EAF0', '#E68548', '#FFD085', '#A45C0D', '#944127'),
  workbenchPalette('ocean-dark', '远山暮霭', '#567899', '#192735', '#232541', '#E8EBED', '#779CAE', '#A4D5FF', '#416C94', '#305C7D'),
  workbenchPalette('forest-dark', '森息夜语', '#4D805F', '#192438', '#16322F', '#E9EDEA', '#78A881', '#9BE1AF', '#39734F', '#245B4D'),
  workbenchPalette('slate-dark', '莫兰迪夜', '#C2A499', '#202438', '#332433', '#E8E6E3', '#AA8EA7', '#E9C6B8', '#895F51', '#754F70'),
  workbenchPalette('terminal-dark', '旧屏微光', '#6F9F56', '#192634', '#29311E', '#D8E5CF', '#A7B75D', '#B1DB88', '#55712D', '#3D652F'),
]

const declarations = values => Object.entries(values).map(([key, value]) => `  --ag-${key}: ${value};`).join('\n')
const paletteSelector = item => `[data-ag-palette="${item.id}"]`

function themeVariables(includeArco) {
  const legacyBody = ':where(html:not([data-ag-palette])) > body'
  const dark = palettes.filter(item => item.mode === 'dark').map(paletteSelector)
  if (includeArco) dark.push(`${legacyBody}[arco-theme="dark"]:not([data-ag-palette])`)

  const rules = [
    `:root, [data-ag-palette] {
${declarations(tokens)}
  --ag-primary-rgb: ${channels(tokens['action-blue'])};
  --ag-danger-fill: ${tokens.danger};
}`,
    `${dark.join(',\n')} {
${declarations(darkTokens)}
  --ag-primary-rgb: ${channels(smoked['action-blue'])};
}`,
  ]
  for (const item of palettes) {
    if (!Object.keys(item.overrides).length) continue
    const selectors = [paletteSelector(item)]
    if (includeArco) {
      const mode = item.mode === 'dark' ? '[arco-theme="dark"]' : ':not([arco-theme="dark"])'
      selectors.push(`${legacyBody}${mode}:not([data-ag-palette])[data-palette="${item.id}"]`)
    }
    rules.push(`${selectors.join(',\n')} {
${declarations(item.overrides)}
  --ag-primary-rgb: ${channels(item.overrides['action-blue'])};
}`)
  }
  return rules.join('\n')
}

export const tokensCss = themeVariables(false)

const glassClasses = materials.map(({ id }) => {
  const prefix = `--ag-${id.toLowerCase()}`
  return `.ag-glass.ag-${id.toLowerCase()} {
  --ag-fill: var(${prefix}-fill);
  --ag-blur: var(${prefix}-blur);
  --ag-edge: var(${prefix}-border);
  --ag-curve: var(${prefix}-radius);
  --ag-depth: var(${prefix}-shadow);
}`
}).join('\n')

const componentStyles = `
.ag-canvas { background: var(--ag-gradient-canvas); color: var(--ag-text-body); }
.ag-form-row, .ag-form-row > .ag-label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ag-space-8);
  min-width: 0;
}
@keyframes ag-reveal {
  from { opacity: 0; translate: 0 12px; }
  to { opacity: 1; translate: 0 0; }
}
@media (prefers-reduced-motion: no-preference) {
  .ag-reveal {
    animation: ag-reveal var(--ag-motion-reveal) var(--ag-motion-ease) backwards;
    animation-delay: calc(clamp(0, var(--ag-index, 0), 4) * var(--ag-motion-stagger));
  }
  .ag-reveal:focus-within { opacity: 1 !important; translate: none !important; }
}
${glassClasses}
.ag-glass, .ag-surface-content {
  color: var(--ag-text-body);
  background: var(--ag-fill, var(--ag-g2-fill));
  border: 1px solid var(--ag-edge, var(--ag-g2-border));
  border-radius: var(--ag-curve, var(--ag-g2-radius));
  box-shadow: var(--ag-depth, var(--ag-g2-shadow));
  -webkit-backdrop-filter: blur(var(--ag-blur, var(--ag-g2-blur))) saturate(var(--ag-glass-saturation));
  backdrop-filter: blur(var(--ag-blur, var(--ag-g2-blur))) saturate(var(--ag-glass-saturation));
}
.ag-solid, .ag-glass.ag-solid, :is(.ag-glass, .ag-surface-content) :is(.ag-glass, .ag-surface-content), [data-ag-mode="business"] :is(.ag-glass, .ag-surface-content) {
  color: var(--ag-text-body);
  background: var(--ag-panel);
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
.ag-title { font: 500 var(--ag-size-subheading)/var(--ag-leading-subheading) var(--ag-font-sans); color: var(--ag-text-primary); }
.ag-body { font: 400 var(--ag-size-body)/var(--ag-leading-body) var(--ag-font-sans); color: var(--ag-text-body); }
.ag-meta { font: 400 var(--ag-size-small)/var(--ag-leading-small) var(--ag-font-sans); color: var(--ag-text-muted); }
.ag-value, .ag-label, .ag-help, .ag-error {
  font: 400 var(--ag-size-body)/var(--ag-leading-body) var(--ag-font-sans);
  color: var(--ag-text-body);
}
.ag-help { color: var(--ag-text-secondary); }
.ag-error { color: var(--ag-danger); }
.ag-value { color: var(--ag-text-primary); font-weight: 500; }
.ag-btn, .ag-field, .ag-tag {
  box-sizing: border-box;
  color: var(--ag-text-body);
  font: 400 var(--ag-size-body)/var(--ag-leading-body) var(--ag-font-sans);
  border-radius: var(--ag-button-radius);
  min-height: 32px;
  padding: 0 16px;
  border: 1px solid var(--ag-field-border);
  background: var(--ag-field-bg);
}
.ag-btn {
  cursor: pointer;
  display: inline-flex;
  gap: var(--ag-space-8);
  align-items: center;
  justify-content: center;
  padding-inline: 15px;
  transition: box-shadow var(--ag-motion-base) var(--ag-motion-ease), transform var(--ag-motion-reveal) var(--ag-motion-spring);
}
.ag-btn.ag-primary, .ag-btn.ag-danger {
  border-color: transparent;
  background: var(--ag-button-bg) border-box;
  color: var(--ag-button-text);
  box-shadow: var(--ag-shadow-action);
}
.ag-btn.ag-danger { background: var(--ag-danger-fill); box-shadow: var(--ag-shadow-danger); }
.ag-field { max-width: 100%; padding: 4px 12px; }
.ag-field:focus { border-color: var(--ag-focus); outline: none; box-shadow: none; }
.ag-field[aria-invalid="true"] { border-color: var(--ag-danger); }
.ag-field[aria-invalid="true"]:not(:focus) { background: color-mix(in srgb, var(--ag-danger) 10%, var(--ag-field-bg)); }
.ag-field :is(input, progress), .ag-glass progress { accent-color: var(--ag-action-blue); }
.ag-glass > table { background: var(--ag-panel); border-collapse: collapse; font-variant-numeric: tabular-nums; }
.ag-glass > table :is(th, td) { padding: 10px 12px; text-align: start; border-bottom: 1px solid var(--ag-bg-lilac); }
.ag-btn:is([aria-selected="true"], [aria-current="page"]) { color: var(--ag-focus); border-color: currentColor; font-weight: 600; }
.ag-skeleton { height: var(--ag-size-body); background: var(--ag-bg-lilac); border-radius: var(--ag-radius-xs); }
.ag-tag { display: inline-flex; align-items: center; min-height: 24px; padding: 0 var(--ag-space-8); border-radius: var(--ag-radius-xs); }
.ag-btn:enabled:hover { box-shadow: var(--ag-shadow-3); }
.ag-btn:enabled:hover:is(.ag-primary, .ag-danger, [aria-selected="true"], [aria-current="page"]) { box-shadow: var(--ag-shadow-hover); }
.ag-btn:enabled:active { transform: scale(.97); transition: transform var(--ag-motion-fast) var(--ag-motion-ease); }
.ag-btn:disabled, .ag-field:disabled { cursor: not-allowed; color: var(--ag-text-disabled); background: var(--ag-bg-ice); box-shadow: none; }
.ag-btn:focus-visible, .ag-glass :focus-visible:not(.ag-field) { outline: 2px solid var(--ag-focus); outline-offset: 3px; }
@media (forced-colors: active) {
  .ag-field:focus { outline: 1px solid Highlight; outline-offset: -1px; }
}
dialog.ag-glass::backdrop { background: var(--ag-overlay-scrim); }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .ag-glass, .ag-surface-content { background: var(--ag-panel); }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  .ag-glass, .ag-surface-content { background: var(--ag-panel); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ag-btn, .ag-btn:enabled:active { transition: none; transform: none; }
}
@media (pointer: coarse) {
  .ag-btn, .ag-field { min-height: 44px; }
}
`

export const cssText = themeVariables(true) + componentStyles

export function singlePaletteCss(palette) {
  const values = { ...tokens, ...(palette.mode === 'dark' ? darkTokens : {}), ...palette.overrides }
  return `:root, ${paletteSelector(palette)} {
${declarations(values)}
  --ag-primary-rgb: ${channels(values['action-blue'])};
  --ag-danger-fill: ${tokens.danger};
}${componentStyles}`
}
