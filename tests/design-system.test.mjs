import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import 'vue'
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc'
import { transformWithEsbuild } from 'vite'
import { kit, tokens, cssText, typeScale, components, guide, arcoExamples } from '../src/system.js'
import { tokensCss } from '../src/tokens.js'

const readPublic = file => readFile(new URL(`../public/${file}`, import.meta.url), 'utf8')
const readProject = file => readFile(new URL(`../${file}`, import.meta.url), 'utf8')

let themeImportId = 0

function importThemeModule() {
  return import(new URL(`../src/shared/theme.js?test=${++themeImportId}`, import.meta.url).href)
}

function createMemoryStorage(entries = {}) {
  const values = new Map(Object.entries(entries))
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null },
    setItem(key, value) { values.set(key, String(value)) },
    removeItem(key) { values.delete(key) },
    clear() { values.clear() },
  }
}

function createAttributeBag() {
  const values = new Map()
  return {
    setAttribute(name, value) { values.set(name, String(value)) },
    removeAttribute(name) { values.delete(name) },
    getAttribute(name) { return values.get(name) ?? null },
    hasAttribute(name) { return values.has(name) },
  }
}

function installBrowserMocks({ search = '', storage }) {
  const globalKeys = ['window', 'document', 'localStorage']
  const previous = new Map(globalKeys.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]))
  const html = { dataset: {}, style: {} }
  const body = createAttributeBag()
  const meta = createAttributeBag()
  const document = {
    documentElement: html,
    body,
    querySelector(selector) {
      return selector === 'meta[name="theme-color"]' ? meta : null
    },
  }
  const window = { location: { search }, localStorage: storage }

  Object.defineProperty(globalThis, 'window', { value: window, configurable: true, writable: true })
  Object.defineProperty(globalThis, 'document', { value: document, configurable: true, writable: true })
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true })

  return {
    html,
    body,
    meta,
    restore() {
      for (const [name, descriptor] of previous) {
        if (descriptor) Object.defineProperty(globalThis, name, descriptor)
        else delete globalThis[name]
      }
    },
  }
}

const WORKBENCH_PALETTE_IDS = [
  'light', 'slate-light', 'ocean-light', 'forest-light',
  'dark', 'ocean-dark', 'forest-dark', 'slate-dark', 'terminal-dark',
]
const DEFAULT_PALETTE_IDS = ['aurora-light', 'aurora-dark']
const GLASS_COLOR_KEYS = [
  'g1-fill', 'g1-border', 'g2-fill', 'g2-border',
  'g3-fill', 'g3-border', 'g4-fill', 'g4-border',
]
const PALETTE_TEXT_KEYS = [
  'text-primary', 'text-body', 'text-secondary', 'text-muted',
  'action-blue', 'action-purple', 'success', 'warning', 'danger', 'info', 'focus',
]

function paletteTokens(palette) {
  const base = palette.mode === 'dark' ? { ...tokens, ...kit.darkTokens } : tokens
  return { ...base, ...palette.overrides }
}

function contrastRatio(first, second) {
  const firstLevel = luminance(first)
  const secondLevel = luminance(second)
  return (Math.max(firstLevel, secondLevel) + .05) / (Math.min(firstLevel, secondLevel) + .05)
}

function gradientStops(value, palette) {
  return [...value.matchAll(/#[a-f\d]{6}|var\(--ag-([\w-]+)\)/gi)]
    .map(match => match[0].startsWith('#') ? match[0] : palette[match[1]])
}

test('模式与皮肤独立持久化，四种组合同步根节点状态', async () => {
  const storage = createMemoryStorage()
  const mocks = installBrowserMocks({ storage })
  try {
    const { initTheme, useTheme } = await importThemeModule()
    assert.equal(initTheme(), 'aurora')
    const { theme, mode, setTheme, setMode, activeTokens } = useTheme()
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'light')
    assert.equal(mocks.html.dataset.theme, 'aurora')
    assert.equal(mocks.body.getAttribute('arco-theme'), null)

    setTheme('native')
    assert.equal(storage.getItem('aurora-glass-arco-theme'), 'native')
    assert.equal(storage.getItem('aurora-glass-color-mode'), null)
    assert.equal(mode.value, 'light')

    setMode('dark')
    assert.equal(storage.getItem('aurora-glass-arco-theme'), 'native')
    assert.equal(storage.getItem('aurora-glass-color-mode'), 'dark')
    assert.equal(theme.value, 'native')
    assert.equal(mocks.body.getAttribute('arco-theme'), 'dark')

    for (const [nextTheme, nextMode] of [
      ['aurora', 'light'],
      ['aurora', 'dark'],
      ['native', 'light'],
      ['native', 'dark'],
    ]) {
      setTheme(nextTheme)
      setMode(nextMode)
      assert.equal(activeTokens.value['action-blue'], nextMode === 'dark' ? kit.darkTokens['action-blue'] : tokens['action-blue'])
      assert.equal(activeTokens.value['space-16'], tokens['space-16'])
      assert.equal(mocks.html.dataset.theme, nextTheme)
      assert.equal(mocks.html.style.colorScheme, nextMode)
      assert.equal(mocks.meta.getAttribute('content'), nextMode === 'dark' ? kit.darkTokens['bg-ice'] : '#E8ECFF')
      if (nextMode === 'dark') {
        assert.equal(mocks.body.getAttribute('arco-theme'), 'dark')
      } else {
        assert.equal(mocks.body.getAttribute('arco-theme'), null)
        assert.equal(mocks.body.hasAttribute('arco-theme'), false)
      }
    }

    setTheme('native')
    setMode('dark')
    const reloaded = await importThemeModule()
    assert.equal(reloaded.initTheme(), 'native')
    const persisted = reloaded.useTheme()
    assert.equal(persisted.theme.value, 'native')
    assert.equal(persisted.mode.value, 'dark')
    assert.equal(mocks.html.dataset.theme, 'native')
    assert.equal(mocks.body.getAttribute('arco-theme'), 'dark')
  } finally {
    mocks.restore()
  }
})

test('查询参数覆盖本地存储的模式与皮肤', async () => {
  const storage = createMemoryStorage({
    'aurora-glass-arco-theme': 'aurora',
    'aurora-glass-color-mode': 'light',
  })
  const mocks = installBrowserMocks({ search: '?mode=dark&theme=native', storage })
  try {
    const { initTheme, useTheme } = await importThemeModule()
    assert.equal(initTheme(), 'native')
    const { theme, mode } = useTheme()
    assert.equal(theme.value, 'native')
    assert.equal(mode.value, 'dark')
    assert.equal(mocks.html.dataset.theme, 'native')
    assert.equal(mocks.html.style.colorScheme, 'dark')
    assert.equal(mocks.body.getAttribute('arco-theme'), 'dark')
  } finally {
    mocks.restore()
  }
})

test('localStorage 禁用时仍可切换模式与皮肤', async () => {
  let reads = 0
  let writes = 0
  const storage = {
    getItem() {
      reads += 1
      throw new Error('localStorage disabled')
    },
    setItem() {
      writes += 1
      throw new Error('localStorage disabled')
    },
  }
  const mocks = installBrowserMocks({ storage })
  try {
    const { useTheme } = await importThemeModule()
    const { theme, mode, toggleTheme, toggleMode } = useTheme()
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'light')

    toggleTheme()
    assert.equal(theme.value, 'native')
    assert.equal(mocks.html.dataset.theme, 'native')

    toggleMode()
    assert.equal(mode.value, 'dark')
    assert.equal(mocks.body.getAttribute('arco-theme'), 'dark')

    toggleMode()
    assert.equal(mode.value, 'light')
    assert.equal(mocks.body.getAttribute('arco-theme'), null)

    toggleTheme()
    assert.equal(theme.value, 'aurora')
    assert.equal(mocks.html.dataset.theme, 'aurora')
    assert.ok(reads >= 2)
    assert.ok(writes >= 4)
  } finally {
    mocks.restore()
  }
})

test('useTheme 提供十一款普通配色数组与默认项', async () => {
  const storage = createMemoryStorage()
  const mocks = installBrowserMocks({ storage })
  try {
    const { initTheme, useTheme } = await importThemeModule()
    assert.equal(initTheme(), 'aurora')
    const { palettes, paletteId, setPalette } = useTheme()
    assert.ok(Array.isArray(palettes))
    assert.equal(palettes.length, 11)
    assert.equal(typeof setPalette, 'function')
    assert.ok(paletteId && 'value' in paletteId)
    assert.equal(paletteId.value, 'aurora-light')
    assert.equal(new Set(palettes.map(({ id }) => id)).size, 11)
    for (const id of DEFAULT_PALETTE_IDS) assert.ok(palettes.some(palette => palette.id === id), id)
    assert.deepEqual(
      palettes.filter(({ id }) => WORKBENCH_PALETTE_IDS.includes(id)).map(({ id }) => id).sort(),
      [...WORKBENCH_PALETTE_IDS].sort(),
    )
    for (const palette of palettes) {
      for (const field of ['id', 'name', 'mode', 'accent', 'canvas', 'panel', 'overrides']) {
        assert.ok(Object.hasOwn(palette, field), `${palette.id}.${field}`)
      }
      assert.ok(palette.name.length, `${palette.id}.name`)
      assert.ok(['light', 'dark'].includes(palette.mode), `${palette.id}.mode`)
      for (const field of ['accent', 'canvas', 'panel']) {
        assert.ok(typeof palette[field] === 'string' && palette[field].length, `${palette.id}.${field}`)
      }
      assert.ok(
        palette.overrides && typeof palette.overrides === 'object' && !Array.isArray(palette.overrides),
        `${palette.id}.overrides`,
      )
    }
    const defaults = Object.fromEntries(
      palettes.filter(({ id }) => DEFAULT_PALETTE_IDS.includes(id)).map(palette => [palette.id, palette]),
    )
    assert.equal(defaults['aurora-light'].mode, 'light')
    assert.equal(defaults['aurora-dark'].mode, 'dark')
    assert.equal(defaults['aurora-light'].canvas, tokens['bg-ice'])
    assert.equal(defaults['aurora-dark'].canvas, kit.darkTokens['bg-ice'])
    assert.equal(mocks.body.getAttribute('data-palette'), null)
    assert.ok(Array.isArray(kit.palettes))
    assert.equal(kit.palettes.length, 11)
    assert.deepEqual(kit.palettes, palettes)
  } finally {
    mocks.restore()
  }
})

test('配色选择同步明暗与皮肤，分别记忆并忽略无效标识', async () => {
  const storage = createMemoryStorage()
  const mocks = installBrowserMocks({ storage })
  try {
    const { useTheme } = await importThemeModule()
    const { theme, mode, paletteId, setPalette, setTheme, toggleMode, activeTokens } = useTheme()
    const paletteById = id => kit.palettes.find(palette => palette.id === id)
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'aurora-light')
    assert.equal(mocks.body.getAttribute('data-palette'), null)
    assert.equal(mocks.meta.getAttribute('content'), '#E8ECFF')

    setTheme('native')
    setPalette('not-a-palette')
    assert.equal(theme.value, 'native')
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'aurora-light')
    assert.equal(storage.getItem('aurora-glass-arco-theme'), 'native')
    assert.equal(storage.getItem('aurora-glass-color-mode'), null)
    assert.equal(mocks.html.dataset.theme, 'native')
    assert.equal(mocks.body.getAttribute('data-palette'), null)

    setPalette('forest-light')
    const forestLight = paletteTokens(paletteById('forest-light'))
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'forest-light')
    assert.equal(mocks.html.dataset.theme, 'aurora')
    assert.equal(mocks.body.getAttribute('arco-theme'), null)
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-light')
    assert.equal(activeTokens.value['bg-ice'], forestLight['bg-ice'])
    assert.equal(activeTokens.value['text-primary'], forestLight['text-primary'])
    assert.equal(activeTokens.value['g1-fill'], forestLight['g1-fill'])

    toggleMode()
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'aurora-dark')
    assert.equal(mocks.body.getAttribute('arco-theme'), 'dark')
    assert.equal(mocks.body.getAttribute('data-palette'), null)
    assert.equal(mocks.meta.getAttribute('content'), kit.darkTokens['bg-ice'])
    assert.deepEqual(activeTokens.value, { ...tokens, ...kit.darkTokens })

    toggleMode()
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'forest-light')
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-light')

    setPalette('forest-dark')
    const forestDark = paletteTokens(paletteById('forest-dark'))
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'forest-dark')
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-dark')
    assert.equal(activeTokens.value['bg-ice'], forestDark['bg-ice'])
    assert.equal(activeTokens.value['g1-fill'], forestDark['g1-fill'])

    toggleMode()
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'forest-light')
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-light')
    toggleMode()
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'forest-dark')
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-dark')

    for (const id of WORKBENCH_PALETTE_IDS) {
      const palette = paletteById(id)
      setPalette(id)
      assert.equal(theme.value, 'aurora', id)
      assert.equal(mode.value, palette.mode, id)
      assert.equal(paletteId.value, id)
      assert.equal(mocks.body.getAttribute('data-palette'), id)
    }
    for (const id of DEFAULT_PALETTE_IDS) {
      setPalette(id)
      assert.equal(paletteId.value, id)
      assert.equal(mocks.body.getAttribute('data-palette'), null, id)
    }

    setPalette('forest-dark')
    setTheme('native')
    assert.equal(theme.value, 'native')
    assert.equal(mocks.html.dataset.theme, 'native')
    assert.equal(mocks.body.getAttribute('data-palette'), null)
    assert.deepEqual(activeTokens.value, { ...tokens, ...kit.darkTokens })
    setTheme('aurora')
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-dark')
    assert.equal(activeTokens.value['g1-fill'], paletteById('forest-dark').overrides['g1-fill'])
  } finally {
    mocks.restore()
  }
})

test('明暗配色分别持久化，刷新后恢复', async () => {
  const storage = createMemoryStorage()
  const firstMocks = installBrowserMocks({ storage })
  try {
    const { useTheme } = await importThemeModule()
    const { setPalette, mode, paletteId } = useTheme()
    setPalette('forest-light')
    setPalette('ocean-dark')
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'ocean-dark')
    assert.equal(storage.getItem('aurora-glass-arco-theme'), 'aurora')
    assert.equal(storage.getItem('aurora-glass-color-mode'), 'dark')
  } finally {
    firstMocks.restore()
  }

  const reloadedMocks = installBrowserMocks({ storage })
  try {
    const { initTheme, useTheme } = await importThemeModule()
    assert.equal(initTheme(), 'aurora')
    const { theme, mode, paletteId, toggleMode, activeTokens } = useTheme()
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'ocean-dark')
    assert.equal(reloadedMocks.html.dataset.theme, 'aurora')
    assert.equal(reloadedMocks.body.getAttribute('arco-theme'), 'dark')
    assert.equal(reloadedMocks.body.getAttribute('data-palette'), 'ocean-dark')
    assert.equal(
      activeTokens.value['bg-ice'],
      kit.palettes.find(({ id }) => id === 'ocean-dark').overrides['bg-ice'],
    )

    toggleMode()
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'forest-light')
    assert.equal(reloadedMocks.body.getAttribute('data-palette'), 'forest-light')
    assert.equal(
      activeTokens.value['bg-ice'],
      kit.palettes.find(({ id }) => id === 'forest-light').overrides['bg-ice'],
    )

    toggleMode()
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'ocean-dark')
    assert.equal(reloadedMocks.body.getAttribute('data-palette'), 'ocean-dark')
  } finally {
    reloadedMocks.restore()
  }
})

test('URL 配色覆盖已有存储并决定明暗，显式原生主题保持原生', async () => {
  const storage = createMemoryStorage()
  const seedMocks = installBrowserMocks({ storage })
  try {
    const { useTheme } = await importThemeModule()
    const { setPalette, setMode, setTheme } = useTheme()
    setPalette('forest-light')
    setPalette('slate-dark')
    setMode('light')
    setTheme('native')
  } finally {
    seedMocks.restore()
  }

  const queryMocks = installBrowserMocks({ storage, search: '?palette=forest-dark' })
  try {
    const { initTheme, useTheme } = await importThemeModule()
    assert.equal(initTheme(), 'aurora')
    const { theme, mode, paletteId, activeTokens } = useTheme()
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'forest-dark')
    assert.equal(queryMocks.html.dataset.theme, 'aurora')
    assert.equal(queryMocks.body.getAttribute('arco-theme'), 'dark')
    assert.equal(queryMocks.body.getAttribute('data-palette'), 'forest-dark')
    const expected = paletteTokens(kit.palettes.find(({ id }) => id === 'forest-dark'))
    assert.equal(activeTokens.value['bg-ice'], expected['bg-ice'])
    assert.equal(activeTokens.value['g1-fill'], expected['g1-fill'])
  } finally {
    queryMocks.restore()
  }

  const nativeMocks = installBrowserMocks({ storage, search: '?palette=forest-dark&theme=native' })
  try {
    const { initTheme, useTheme } = await importThemeModule()
    assert.equal(initTheme(), 'native')
    const { theme, mode, paletteId, activeTokens } = useTheme()
    assert.equal(theme.value, 'native')
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'forest-dark')
    assert.equal(nativeMocks.html.dataset.theme, 'native')
    assert.equal(nativeMocks.body.getAttribute('arco-theme'), 'dark')
    assert.equal(nativeMocks.body.getAttribute('data-palette'), null)
    assert.equal(nativeMocks.meta.getAttribute('content'), kit.darkTokens['bg-ice'])
    assert.deepEqual(activeTokens.value, { ...tokens, ...kit.darkTokens })
  } finally {
    nativeMocks.restore()
  }
})

test('localStorage 禁用时配色切换与明暗记忆仍可用', async () => {
  let reads = 0
  let writes = 0
  const storage = {
    getItem() {
      reads += 1
      throw new Error('localStorage disabled')
    },
    setItem() {
      writes += 1
      throw new Error('localStorage disabled')
    },
  }
  const mocks = installBrowserMocks({ storage })
  try {
    const { useTheme } = await importThemeModule()
    const { theme, mode, paletteId, setPalette, toggleMode, activeTokens } = useTheme()
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'aurora-light')

    setPalette('forest-dark')
    assert.equal(theme.value, 'aurora')
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'forest-dark')
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-dark')
    assert.equal(
      activeTokens.value['g1-fill'],
      kit.palettes.find(({ id }) => id === 'forest-dark').overrides['g1-fill'],
    )

    toggleMode()
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'aurora-light')
    assert.equal(mocks.body.getAttribute('data-palette'), null)

    setPalette('forest-light')
    assert.equal(mode.value, 'light')
    assert.equal(paletteId.value, 'forest-light')
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-light')

    toggleMode()
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'forest-dark')
    assert.equal(mocks.body.getAttribute('data-palette'), 'forest-dark')

    setPalette('not-a-palette')
    assert.equal(mode.value, 'dark')
    assert.equal(paletteId.value, 'forest-dark')
    assert.ok(reads > 0)
    assert.ok(writes > 0)
  } finally {
    mocks.restore()
  }
})

test('交付包与预览数据一致', async () => {
  assert.deepEqual(JSON.parse(await readPublic('aurora-glass.json')), kit)
  assert.equal(await readPublic('aurora-glass.css'), cssText)
  const typed = JSON.parse(await readPublic('foundation.tokens.json'))
  const arcoTheme = await readProject('src/arco-theme.css')
  assert.equal(await readPublic('aurora-arco.css'), arcoTheme)
  for (const [name, { $type, $value }] of Object.entries(typed)) {
    assert.ok(Object.hasOwn(tokens, name))
    if (typeof $value === 'string') {
      const target = $value.slice(1, -1)
      assert.equal(typed[target].$type, $type)
      assert.equal(tokens[name], `var(--ag-${target})`)
    } else if ($type === 'cubicBezier') {
      assert.equal($value.length, 4)
      assert.ok($value.every(Number.isFinite))
      assert.ok([0, 2].every(index => $value[index] >= 0 && $value[index] <= 1))
      assert.deepEqual($value, tokens[name].match(/-?[\d.]+/g).map(Number))
    } else if ($type === 'color') assert.equal(tokens[name], $value.hex)
    else if ($type === 'fontWeight') assert.equal(tokens[name], String($value))
    else assert.equal(tokens[name], `${$value.value}${$value.unit}`)
  }
})

test('接入体积使用发布文件，Arco 分别压缩后合计，不重复计入纯变量', async () => {
  const sizes = JSON.parse(await readProject('src/shared/cssSizes.json'))
  const { cssFile, tokensFile } = kit.integration
  for (const [name, files] of Object.entries({
    tokens: [tokensFile], glass: [cssFile], adapter: [kit.arco.cssFile], arco: [cssFile, kit.arco.cssFile],
  })) {
    const styles = await Promise.all(files.map(readPublic))
    const bytes = Buffer.byteLength(styles.join(''))
    const compressed = styles.reduce((total, style) => total + gzipSync(style, { level: 6 }).length, 0)
    assert.deepEqual(sizes[name], { raw: (bytes / 1024).toFixed(1), gzip: (compressed / 1024).toFixed(1) }, name)
  }
})

test('版本清单、源码示例与按需入口和交付文件一致', async () => {
  const manifest = JSON.parse(await readPublic(kit.integration.manifestFile))
  const lock = JSON.parse(await readProject('package-lock.json'))
  const sizes = JSON.parse(await readProject('src/shared/cssSizes.json'))
  assert.equal(manifest.version, kit.version)
  assert.equal(lock.version, kit.version)
  assert.equal(lock.packages[''].version, kit.version)
  assert.deepEqual(manifest.typographyPolicy, kit.typographyPolicy)
  assert.deepEqual(manifest.entries.tokens, [kit.integration.tokensFile])
  assert.deepEqual(manifest.entries.glass, [kit.integration.cssFile])
  assert.deepEqual(manifest.entries.arco, [kit.integration.cssFile, kit.arco.cssFile])
  assert.deepEqual(manifest.examples, kit.integration.exampleFiles)
  const files = new Set([...Object.values(manifest.entries).flat(), ...Object.values(manifest.palettes),
    ...Object.values(manifest.examples), 'aurora-glass.json', 'foundation.tokens.json'])
  assert.deepEqual(new Set(Object.keys(manifest.files)), files)
  for (const [name, metrics] of Object.entries(manifest.files)) {
    const source = await readPublic(name)
    assert.equal(metrics.bytes, Buffer.byteLength(source), name)
    assert.equal(metrics.gzipBytes, gzipSync(source, { level: 6 }).length, name)
  }
  for (const [kind, file] of Object.entries(manifest.examples)) {
    assert.equal(await readPublic(file), kit.integration.examples[kind])
  }
  for (const { id, mode, overrides } of kit.palettes) {
    const file = manifest.palettes[id]
    const css = await readPublic(file)
    const metrics = manifest.files[file]
    assert.ok(metrics.gzipBytes < manifest.files[kit.integration.cssFile].gzipBytes)
    assert.deepEqual(sizes.palettes[id], { raw: (metrics.bytes / 1024).toFixed(1), gzip: (metrics.gzipBytes / 1024).toFixed(1) })
    assert.ok(css.includes(`[data-ag-palette="${id}"]`))
    assert.equal(css.slice(css.indexOf('.ag-canvas')), cssText.slice(cssText.indexOf('.ag-canvas')))
    for (const [key, value] of Object.entries({ ...tokens, ...(mode === 'dark' ? kit.darkTokens : {}), ...overrides })) {
      assert.ok(css.includes(`--ag-${key}: ${value};`), `${id}/${key}`)
    }
  }
})

test('AI 小字例外与反例使用已发布文字角色', async () => {
  const { typographyPolicy, textRoles } = JSON.parse(await readPublic('aurora-glass.json'))
  assert.equal(typographyPolicy.minimumBodyPx, 14)
  const small = Object.keys(textRoles).filter(key => typeScale[textRoles[key].typography][0] < 14)
  assert.deepEqual(Object.keys(typographyPolicy.allowedSmallRoles), small)
  for (const example of typographyPolicy.examples) {
    assert.ok(example.avoid && example.reason && textRoles[example.use])
    assert.equal(textRoles[example.use].typography, 'body')
  }
})

test('变量入口仅声明 --ag-*，全量 CSS 和纯变量均支持局部配色', async () => {
  assert.equal(await readPublic(kit.integration.tokensFile), tokensCss)
  assert.equal(await readPublic(kit.integration.cssFile), cssText)
  assert.doesNotMatch(tokensCss, /arco|\bbody\b\[|@import|\.ag-/i)
  for (const [, declarations] of tokensCss.matchAll(/\{([^{}]+)\}/g)) {
    for (const property of declarations.trim().split('\n')) assert.match(property, /^\s*--ag-[\w-]+:/)
  }
  for (const source of [cssText, tokensCss]) {
    assert.ok(source.includes(':root, [data-ag-palette]'))
    for (const item of kit.palettes) {
      if (item.id !== 'aurora-light') assert.ok(source.includes(`[data-ag-palette="${item.id}"]`), item.id)
    }
  }
})

test('通用接入示例可独立编译，保留项目框架', async () => {
  const { examples } = kit.integration
  for (const code of Object.values(examples)) assert.doesNotMatch(code, /arco/i)
  for (const code of [examples.html, examples.vue, examples.react]) {
    assert.ok(code.includes(kit.integration.cssFile))
    assert.ok(code.includes(kit.integration.paletteAttribute))
  }
  assert.ok(examples.css.includes(kit.integration.tokensFile))
  const { descriptor, errors } = parse(examples.vue, { filename: 'EmailForm.vue' })
  assert.deepEqual(errors, [])
  const script = compileScript(descriptor, { id: 'email', inlineTemplate: true })
  assert.ok(script.content.includes('data-ag-palette'))
  const react = await transformWithEsbuild(examples.react, 'EmailForm.jsx')
  assert.ok(react.code.includes('data-ag-palette'))
  assert.doesNotMatch(guide.rules.join(' '), /Arco|React|Vue/)
})

test('Arco 适配主题、示例与版本随资源包交付', async () => {
  const arcoTheme = await readPublic('aurora-arco.css')
  const pkg = JSON.parse(await readProject('package.json'))
  assert.equal(pkg.version, guide.version)
  assert.equal(kit.version, guide.version)
  assert.equal(kit.arco.cssFile, 'aurora-arco.css')
  assert.equal(kit.arco.nativeAttribute, 'data-theme="native"')
  assert.equal(kit.arco.auroraAttribute, 'data-theme="aurora"')
  assert.equal(kit.arco.components, arcoExamples)
  assert.match(arcoTheme, /html\[data-theme="aurora"\]/)
  assert.doesNotMatch(arcoTheme, /html\[data-theme="native"\]/)
  assert.match(arcoTheme, /html\[data-theme="aurora"\] body:not\(\[arco-theme="dark"\]\) \{[\s\S]*?--primary-6: 56, 86, 204;/)
  const darkBridge = arcoTheme.match(/html\[data-theme="aurora"\] body\[arco-theme="dark"\]\s*\{([\s\S]*?)\}/)
  assert.ok(darkBridge, 'theme missing dark bridge')
  assert.match(darkBridge[1], /--color-bg-1:/)
  assert.match(darkBridge[1], /--color-text-1:/)
  assert.match(arcoTheme, /--green-6: var\(--success-6\)/)
  for (const selector of [
    'html[data-theme="aurora"] body:not([arco-theme="dark"])',
    'html[data-theme="aurora"] body[arco-theme="dark"]',
    '.arco-btn',
    '.arco-layout-sider',
    '.arco-input-wrapper',
    '.arco-select-view-single',
    '.arco-radio-group-button',
    '.arco-switch',
    '.arco-slider-track::before',
    '.arco-slider-bar',
    '.arco-slider-btn::after',
    '.arco-tabs-tab',
    '.arco-table-container',
    '.arco-pagination-item',
    '.arco-alert',
    '.arco-menu-item',
    '.arco-select-dropdown',
    '.arco-message',
    '.arco-modal',
    '.arco-drawer',
    '.arco-picker-container',
    '.arco-tooltip-content',
    '.arco-skeleton-shape',
    '.arco-progress-line-bar',
  ]) {
    assert.ok(arcoTheme.includes(selector), `theme missing ${selector}`)
  }
  assert.doesNotMatch(arcoTheme, /\.arco-(select-popup|slider-rail|slider-button|progress-line-inner)\b/)
  assert.equal(Object.keys(arcoExamples).length, components.length)
  for (const component of components) {
    const example = arcoExamples[component.id]
    assert.ok(example, `missing Arco example: ${component.id}`)
    assert.equal(example.package, '@arco-design/web-vue')
    assert.ok(example.name)
    assert.match(example.template, /<a-[a-z-]+/)
    assert.ok(Array.isArray(example.themeVars) && example.themeVars.length)
    assert.ok(example.notes)
  }
})

test('切换主题保留控件和弹层的布局尺寸', async () => {
  const theme = await readPublic('aurora-arco.css')
  const layoutTargets = /\.arco-(?:radio-group-button|table-container|pagination-jumper input|pagination-item|modal|modal-footer|drawer)(?![\w-])/
  for (const [, selector, declarations] of theme.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (/\.arco-btn\s*$/.test(selector)) assert.doesNotMatch(declarations, /\bfont-weight\s*:/)
    if (layoutTargets.test(selector)) {
      assert.doesNotMatch(declarations, /\b(?:border|border-width|padding|margin)(?:-top|-bottom)?\s*:/, selector.trim())
    }
  }
})

test('输入控件聚焦和校验错误只使用单层边框', async () => {
  const theme = await readProject('src/arco-theme.css')
  const fieldRules = [...theme.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) => /\.arco-(input|textarea|select-view|picker|cascader-view)\b/.test(selector) && /:focus-within|-focus\b|-error\b/.test(selector))
  for (const field of ['input-wrapper', 'textarea-wrapper', 'select-view-single', 'select-view-multiple']) {
    assert.ok(fieldRules.some(([, selector, declarations]) =>
      selector.includes(`.arco-${field}`) && selector.includes(':focus-within') && /border-color:/.test(declarations)), field)
  }
  for (const [, selector, declarations] of fieldRules) {
    assert.doesNotMatch(declarations, /box-shadow:\s*(?!none\b)\S/, selector)
  }
  assert.match(cssText, /\.ag-field:focus\s*\{[^}]*border-color: var\(--ag-focus\)[^}]*box-shadow: none/)
  assert.match(cssText, /\.ag-field\[aria-invalid="true"\]\s*\{[^}]*border-color: var\(--ag-danger\)/)
  assert.match(cssText, /\.ag-glass :focus-visible:not\(\.ag-field\)/)
})

test('主按钮不使用内阴影，深色去掉投影并保留键盘轮廓', async () => {
  const theme = (await readProject('src/arco-theme.css')).replace(/\/\*[\s\S]*?\*\//g, '')
  const rules = [...theme.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, selector, declarations]) => ({ selector: selector.trim(), declarations }))
  const primaryRules = rules.filter(({ selector }) => /\.arco-btn-primary\b/.test(selector.replace(/:not\([^)]*\)/g, '')))
  assert.ok(primaryRules.length > 0, 'missing primary button rules')
  assert.match(cssText, /\.ag-btn\.ag-primary[^{]*\{[^}]*box-shadow: var\(--ag-shadow-action\)/)
  for (const key of ['shadow-action', 'shadow-hover', 'shadow-danger']) {
    assert.equal(kit.darkTokens[key], 'none')
    assert.notEqual(tokens[key], 'none')
  }
  assert.ok(primaryRules.some(({ selector, declarations }) =>
    selector.includes('body[arco-theme="dark"]') && !selector.includes('disabled') && /box-shadow:\s*none/.test(declarations)))
  for (const { selector, declarations } of primaryRules) {
    assert.doesNotMatch(declarations, /\boutline\s*:\s*(?:none|0)\b/, `${selector} 隐藏了焦点`)
    for (const [, shadow] of declarations.matchAll(/box-shadow\s*:\s*([^;}]+)(?:;|$)/g)) {
      assert.doesNotMatch(shadow, /\binset\b/, `${selector} 使用了内阴影`)
      if (/:hover|:active|:focus-visible/.test(selector) && shadow !== 'none') {
        assert.match(selector, /body:not\(\[arco-theme="dark"\]\)/, `${selector} 会覆盖深色无投影样式`)
      }
    }
  }
  const focusRules = rules.filter(({ selector }) => /(\.arco-btn(?:-[\w-]+)*\b)[^{]*:focus-visible\b/.test(selector))
  assert.ok(focusRules.length > 0, 'missing button focus-visible rule')
  assert.ok(
    focusRules.some(({ declarations }) => /\boutline\s*:\s*[1-9]/.test(declarations)),
    'button focus-visible rule has no visible focus indicator',
  )
})

test('Arco 基线：断点、栅格、Space、按钮与字阶保持同步', async () => {
  const arcoCss = await readProject('node_modules/@arco-design/web-vue/dist/arco.css')
  const arcoResponsive = await readProject('node_modules/@arco-design/web-vue/es/_utils/responsive-observe.js')
  const arcoSpace = await readProject('node_modules/@arco-design/web-vue/es/space/space.js')

  const breakpointMins = Object.fromEntries(
    [...arcoResponsive.matchAll(/(xs|sm|md|lg|xl|xxl): "\(min-width: (\d+)px\)"/g)]
      .map(([, id, value]) => [id, Number(value)]),
  )
  assert.deepEqual(
    guide.arco.breakpoints.map(({ id, min }) => [id, min]),
    [['xs', 0], ...['sm', 'md', 'lg', 'xl', 'xxl'].map((id) => [id, breakpointMins[id]])],
  )
  assert.deepEqual(
    guide.layout,
    guide.arco.breakpoints.map(({ id, min, margin, gap, behavior }) => ({
      id, min, columns: 24, margin, gap, behavior,
    })),
  )
  assert.ok(guide.layout.every(({ columns }) => columns === 24))

  const spaceSizes = Object.fromEntries(
    [...arcoSpace.matchAll(/case "(mini|small|medium|large)":\s*return (\d+);/g)]
      .map(([, name, value]) => [name, Number(value)]),
  )
  assert.deepEqual(spaceSizes, { mini: 4, small: 8, medium: 16, large: 24 })
  for (const px of Object.values(spaceSizes)) assert.equal(tokens[`space-${px}`], `${px}px`)
  assert.deepEqual(
    Object.keys(tokens).filter((key) => key.startsWith('space-')).sort(),
    ['space-16', 'space-24', 'space-32', 'space-4', 'space-48', 'space-8'],
  )

  for (const button of guide.arco.buttonSizes) {
    const rule = arcoCss.match(new RegExp(`\\.arco-btn-size-${button.name}\\s*\\{([^}]+)\\}`))
    assert.ok(rule, `Arco 缺少按钮尺寸 ${button.name}`)
    assert.equal(Number(rule[1].match(/height:\s*(\d+)px/)[1]), button.height)
    assert.equal(Number(rule[1].match(/padding:\s*0\s+(\d+)px/)[1]), button.padding)
    assert.equal(Number(rule[1].match(/font-size:\s*(\d+)px/)[1]), button.fontSize)
  }

  const bodyFont = arcoCss.match(/\nbody\s*\{[^}]*font-family:\s*([^;]+);/)[1].trim()
  assert.equal(tokens['font-sans'], bodyFont)

  const headingWeight = Number(
    arcoCss.match(/h1\.arco-typography,[\s\S]*?h6\.arco-typography\s*\{[^}]*font-weight:\s*(\d+)/)[1],
  )
  assert.equal(headingWeight, 500)
  const headingKeys = ['headline', 'title', 'subtitle', 'heading', 'section', 'subheading']
  headingKeys.forEach((key, index) => {
    const rule = [...arcoCss.matchAll(new RegExp(`h${index + 1}\\.arco-typography\\s*\\{([^}]+)\\}`, 'g'))]
      .find((candidate) => /font-size:/.test(candidate[1]))
    const size = Number(rule[1].match(/font-size:\s*(\d+)px/)[1])
    const lineHeight = Number(rule[1].match(/line-height:\s*([\d.]+)/)[1])
    assert.equal(typeScale[key][0], size, key)
    assert.equal(typeScale[key][1], Math.round(size * lineHeight), key)
    assert.equal(typeScale[key][2], headingWeight, key)
  })
  assert.deepEqual([typeScale.body[0], typeScale.compact[0], typeScale.small[0]], [14, 13, 12])
  assert.deepEqual([typeScale.display[0], typeScale.data[0]], [48, 32])

  for (const key of ['space-12', 'space-20', 'control-sm', 'control-md', 'control-lg']) {
    assert.ok(!Object.hasOwn(tokens, key), key)
  }
  assert.doesNotMatch(cssText, /\.ag-glass (?:table|:is\(th, ?td\))/)
  assert.match(cssText, /\.ag-glass > table/)
})

test('Aurora 主题层只改视觉，不覆盖组件几何与排版', async () => {
  const theme = (await readProject('src/arco-theme.css')).replace(/\/\*[\s\S]*?\*\//g, '')
  assert.doesNotMatch(
    theme,
    /(?:^|[;{])\s*(?:padding|margin|width|height|min-width|max-width|min-height|max-height|top|right|bottom|left|inset|font-family|font-size|font-weight|line-height|letter-spacing|border|border-width|border-top|border-right|border-bottom|border-left)\s*:/m,
  )
})

test('导出的 Arco Vue 示例均可作为单文件组件编译', () => {
  for (const component of components) {
    const example = arcoExamples[component.id]
    const source = `${example.template}\n${example.script}`
    const { descriptor, errors } = parse(source, { filename: `${component.id}.vue` })
    assert.equal(errors.length, 0, `${component.id} 示例解析失败`)
    assert.ok(descriptor.template, `${component.id} 缺少 template`)
    assert.ok(descriptor.scriptSetup, `${component.id} 缺少 script setup`)
    const script = compileScript(descriptor, { id: component.id })
    const template = compileTemplate({
      source: descriptor.template.content,
      filename: `${component.id}.vue`,
      id: component.id,
      compilerOptions: { bindingMetadata: script.bindings },
    })
    assert.equal(template.errors.length, 0, `${component.id} 模板编译失败`)
  }
})

test('每种动效的时长和曲线都能从导出包读取', async () => {
  const typed = JSON.parse(await readPublic('foundation.tokens.json'))
  for (const effect of guide.motion) {
    for (const key of effect.vars) {
      assert.ok(['cubicBezier', 'duration'].includes(typed[key]?.$type), `${effect.id} → ${key}`)
    }
  }
  assert.equal(typed['motion-stagger'].$value.value * 4, 144)
  assert.ok(typed['motion-spring'].$value[1] > 1)
})

test('场景、组件、示例和 CSS 引用可解析', () => {
  const ids = new Set(components.map(item => item.id))
  assert.equal(ids.size, components.length)
  for (const flow of guide.flows) {
    assert.ok(guide.modes.some(mode => mode.id === flow.mode))
    for (const id of flow.components) assert.ok(ids.has(id), id)
  }
  for (const item of components) {
    for (const field of ['name', 'group', 'use', 'avoid', 'states', 'keyboard', 'example', 'vars']) {
      assert.ok(item[field].length, `${item.id}.${field}`)
    }
    for (const key of item.vars) assert.ok(Object.hasOwn(tokens, key), `${item.id} → ${key}`)
    for (const [className] of item.example.matchAll(/\bag-[a-z0-9-]+/g)) assert.ok(cssText.includes(`.${className}`), className)
    for (const [, target] of item.example.matchAll(/(?:for|aria-labelledby|aria-describedby|aria-controls)="([^"]+)"/g)) {
      for (const id of target.split(' ')) assert.ok(item.example.includes(`id="${id}"`), `${item.id} → ${id}`)
    }
  }
  const inspect = (name, path = []) => {
    assert.ok(Object.hasOwn(tokens, name), name)
    assert.ok(!path.includes(name), path.concat(name).join(' → '))
    for (const [, target] of tokens[name].matchAll(/var\(--ag-([\w-]+)/g)) inspect(target, path.concat(name))
  }
  for (const name of Object.keys(tokens)) inspect(name)
})

function luminance(hex) {
  const linear = hex.slice(1).match(/../g).map(channel => {
    const value = parseInt(channel, 16) / 255
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4
  })
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722
}

test('导出的文字角色与表单示例保持正文，只有辅助元数据和计数使用小字', async () => {
  const exported = JSON.parse(await readPublic('aurora-glass.json'))
  assert.deepEqual(exported.textRoles, kit.textRoles)
  assert.match(exported.instructions[0], /14\/22px/)
  assert.ok(exported.guide.checklist.some(item => item.includes('低于 14px')))
  for (const name of ['body', 'description', 'fieldLabel', 'fieldHelp', 'error', 'parameterLabel', 'parameterValue', 'tableCell', 'action']) {
    const role = exported.textRoles[name]
    assert.deepEqual(typeScale[role.typography].slice(0, 2), [14, 22], name)
  }
  for (const [name, role] of Object.entries(exported.textRoles)) {
    assert.ok(tokens[role.color], name)
    assert.equal(typeScale[role.typography][0] < 14, ['metadata', 'count'].includes(name), name)
  }
  for (const name of ['input', 'textarea']) {
    const style = name === 'input' ? 'ag-error' : 'ag-help'
    assert.ok(components.find(item => item.id === name).example.includes(style))
    assert.ok(arcoExamples[name].template.includes(style))
  }
  assert.match(cssText, /\.ag-label, \.ag-help, \.ag-error\s*\{[^}]*var\(--ag-size-body\)\/var\(--ag-leading-body\)/)
})

function composite(background, [red, green, blue, alpha]) {
  const base = background.slice(1).match(/../g).map(channel => parseInt(channel, 16))
  return '#' + [red, green, blue].map((value, index) =>
    Math.round(base[index] * (1 - alpha) + value * alpha).toString(16).padStart(2, '0')).join('')
}

test('十一款配色在阅读底及 G2–G4 玻璃高光、边缘和中部保持文字层级', () => {
  const targets = { 'text-primary': 10, 'text-body': 7, 'text-secondary': 5.5, 'text-muted': 4.5 }
  for (const palette of kit.palettes) {
    const colors = paletteTokens(palette)
    const backgrounds = ['bg-ice', 'bg-blue', 'bg-lilac', 'panel', 'bg-field'].map(key => colors[key])
    const rgba = value => [...value.matchAll(/rgba\(([^)]+)\)/g)].map(match => match[1].split(',').map(Number))
    const stops = rgba(colors['gradient-canvas']).map(stop => composite(colors['bg-ice'], stop))
    stops.push(palette.mode === 'dark' ? '#BEBEBE' : '#5A5A5A')
    for (const layer of ['g2-fill', 'g3-fill', 'g4-fill']) {
      const layers = rgba(colors[layer])
      const fill = layers.pop()
      for (const stop of stops) {
        const surface = composite(stop, fill)
        backgrounds.push(surface, ...layers.map(tint => composite(surface, tint)))
      }
    }
    for (const [ink, minimum] of Object.entries(targets)) {
      for (const background of backgrounds) {
        const ratio = contrastRatio(colors[ink], background)
        assert.ok(ratio >= minimum, `${palette.id} ${ink} / ${background} = ${ratio.toFixed(2)}，要求 ${minimum}`)
      }
    }
  }
})

test('深色资源覆盖同名变量，功能文字及主按钮对比度达标', () => {
  const palette = { ...tokens, ...kit.darkTokens }
  assert.ok(cssText.includes('body[arco-theme="dark"]'))
  for (const [key, value] of Object.entries(kit.darkTokens)) {
    assert.ok(Object.hasOwn(tokens, key), key)
    assert.ok(cssText.includes(`--ag-${key}: ${value};`), key)
  }
  for (const background of ['bg-ice', 'bg-blue', 'bg-lilac', 'bg-field']) {
    for (const ink of ['text-primary', 'text-secondary', 'text-muted', 'action-blue', 'action-purple', 'success', 'danger', 'warning', 'info', 'focus']) {
      const ratio = (luminance(palette[ink]) + .05) / (luminance(palette[background]) + .05)
      assert.ok(ratio >= 4.5, `${ink} / ${background} = ${ratio}`)
    }
  }
  const stops = palette['gradient-action'].match(/#[a-f\d]{6}/gi)
  assert.equal(stops.length, 2)
  for (const color of stops) assert.ok((luminance(palette['text-on-action']) + .05) / (luminance(color) + .05) >= 4.5)
})

test('浅底正文、功能文字、焦点环和白字按钮达到目标对比度', () => {
  function check(light, dark, minimum) {
    const ratio = (luminance(tokens[light]) + .05) / (luminance(tokens[dark]) + .05)
    assert.ok(ratio >= minimum, `${light} / ${dark} = ${ratio}`)
  }
  for (const background of ['bg-ice', 'bg-blue', 'bg-lilac', 'bg-field']) {
    for (const foreground of ['text-primary', 'text-secondary', 'text-muted', 'danger', 'warning', 'success', 'info', 'action-blue']) {
      check(background, foreground, 4.5)
    }
    check(background, 'focus', 3)
  }
  check('bg-field', 'line', 3)
  for (const action of ['action-purple', 'action-blue', 'danger']) check('text-on-action', action, 4.5)
})

test('十一款配色共享对应明暗模式的背景结构、玻璃填充强度和边缘', () => {
  assert.ok(Array.isArray(kit.palettes))
  assert.equal(kit.palettes.length, 11)
  const baseByMode = {
    light: tokens,
    dark: { ...tokens, ...kit.darkTokens },
  }
  const withoutTint = value => value.replace(/rgba\(\d+,\d+,\d+,/g, 'rgba(rgb,')
  const canvasStructure = value => withoutTint(value).replace(/#[a-f\d]{6}/gi, 'color')
  assert.equal(tokens['gradient-canvas'].match(/radial-gradient\(/g).length, 4)
  assert.equal(canvasStructure(kit.darkTokens['gradient-canvas']), canvasStructure(tokens['gradient-canvas']))
  for (const palette of kit.palettes) {
    const effective = paletteTokens(palette)
    const base = baseByMode[palette.mode]
    assert.equal(palette.canvas, base['bg-ice'])
    assert.equal(palette.panel, base.panel)
    assert.equal(withoutTint(effective['gradient-canvas']), withoutTint(base['gradient-canvas']), palette.id)
    for (const key of ['panel', 'bg-ice', 'bg-field', ...Object.keys(base).filter(key => /^g[1-4]-/.test(key))]) {
      const expected = key.endsWith('-fill') ? withoutTint(base[key]) : base[key]
      const actual = key.endsWith('-fill') ? withoutTint(effective[key]) : effective[key]
      assert.equal(actual, expected, `${palette.id}.${key}`)
    }
    for (const key of GLASS_COLOR_KEYS) {
      assert.ok(typeof effective[key] === 'string' && effective[key].length, `${palette.id}.${key}`)
    }
    if (!WORKBENCH_PALETTE_IDS.includes(palette.id)) continue
    for (const key of GLASS_COLOR_KEYS) {
      assert.ok(Object.hasOwn(palette.overrides, key), `${palette.id}.overrides.${key}`)
    }
    assert.notEqual(effective['bg-blue'], base['bg-blue'])
    assert.notEqual(effective['bg-lilac'], base['bg-lilac'])
    const rule = cssText.match(new RegExp(`(body[^\\n{]*\\[data-palette="${palette.id}"\\])\\s*\\{([\\s\\S]*?)\\}`))
    assert.ok(rule, `导出 CSS 缺少 ${palette.id}`)
    if (palette.mode === 'dark') assert.match(rule[1], /\[arco-theme="dark"\]/)
    else assert.match(rule[1], /:not\(\[arco-theme="dark"\]\)/)
    for (const key of ['bg-ice', 'text-primary', 'gradient-action', 'gradient-canvas', ...GLASS_COLOR_KEYS]) {
      assert.match(rule[2], new RegExp(`--ag-${key}:`), `${palette.id} → ${key}`)
    }
  }
  for (const id of DEFAULT_PALETTE_IDS) {
    assert.doesNotMatch(cssText, new RegExp(`\\[data-palette="${id}"\\]`))
  }
})

test('全局背景只保留亮色的四个光斑，暗色不再叠加光带', async () => {
  const { descriptor } = parse(await readProject('src/App.vue'))
  const background = descriptor.template.ast.children.find(node => node.props?.some(prop => prop.value?.content === 'app-bg'))
  const layers = background.children.filter(node => node.tag)
  assert.deepEqual(layers.map(node => node.props.find(prop => prop.name === 'class')?.value.content),
    ['orb orb-1', 'orb orb-2', 'orb orb-3', 'orb orb-4'])
  assert.doesNotMatch(await readProject('src/site-dark.css'), /ambient-ribbon/)
})

test('演示站沿用画布和极光原图，配色不单独替换背景或卡片材质', async () => {
  const styles = await readProject('src/styles.css')
  const modes = await readProject('src/site-dark.css')
  assert.match(styles, /\.app-bg\s*\{[^}]*background:\s*var\(--ag-gradient-canvas\)/)
  assert.doesNotMatch(modes, /\.orb(?:-\d)?\b[^{}]*\{[^}]*display:\s*none/)
  for (const page of ['OverviewPage.vue', 'WorkbenchPage.vue', 'foundations/MaterialSection.vue']) {
    assert.match(await readProject(`src/pages/${page}`), /url\(['"]?\/aurora\.webp/)
  }
  const standard = modes.replace(/@media\s*\(prefers-reduced-transparency:\s*reduce\)\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, '')
  for (const [, selector, declarations] of standard.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/::(?:before|after)\s*$/.test(selector) && /\.(?:stage|wb-stage|sample-mat|material-stage|material-preview)(?=[,\s)])/.test(selector)) {
      assert.doesNotMatch(declarations, /\bbackground(?:-image)?\s*:/, selector)
    }
    if (selector.includes('[data-palette]') && /\.(?:app-bg|orb|g-card)(?=[,\s)])/.test(selector)) {
      assert.doesNotMatch(declarations, /\b(?:display|background-image|background)\s*:/, selector)
    }
  }
})

test('材质预设、当前配色和导出 CSS 使用相同的明暗填充、描边和模糊', async () => {
  const { useTheme } = await importThemeModule()
  const { activeMaterials, setPalette } = useTheme()
  for (const palette of kit.palettes) {
    setPalette(palette.id)
    const colors = paletteTokens(palette)
    const dark = palette.mode === 'dark'
    assert.equal(colors['glass-saturation'], dark ? '108%' : '115%')
    assert.deepEqual(activeMaterials.value.map(layer => layer.fill), dark ? [58, 87, 92, 96] : [44, 76, 88, 94])
    for (const layer of activeMaterials.value) {
      const key = layer.id.toLowerCase()
      const fill = colors[`${key}-fill`]
      if (dark) assert.match(fill, /^linear-gradient\(142deg,/)
      assert.ok(fill.endsWith(`,${layer.fill / 100})`))
      assert.ok(colors[`${key}-border`].endsWith(`,${layer.border / 100})`))
      assert.equal(colors[`${key}-blur`], `${layer.blur}px`)
      assert.ok(colors[`${key}-shadow`].endsWith(layer.shadow))
    }
  }
})

test('11 套配色共用稳定的阅读底，实底正文至少 10:1，角色对比度偏差不超过 10%', () => {
  for (const palette of kit.palettes) {
    const colors = paletteTokens(palette)
    let previous = Infinity
    for (const key of ['text-primary', 'text-body', 'text-secondary', 'text-muted']) {
      const ratio = contrastRatio(colors[key], colors.panel)
      assert.ok(ratio < previous, `${palette.id} ${key} 文字层级`)
      previous = ratio
      const baseline = contrastRatio(tokens[key], tokens.panel)
      assert.ok(Math.abs(ratio / baseline - 1) <= .1, `${palette.id} ${key} ${ratio} / ${baseline}`)
      if (key === 'text-body') assert.ok(ratio >= 10)
    }
  }
  assert.match(cssText, /\.ag-solid,[^{]+\{[^}]*background: var\(--ag-panel\)[^}]*backdrop-filter: none/)
})

test('实验台圆环使用数值直径，进度组件不把像素值传给 size', async () => {
  const lab = await readProject('src/pages/ArcoLabPage.vue')
  const progressTags = lab.match(/<a-progress\b[^>]*>/g) || []
  const circle = progressTags.find(tag => tag.includes('type="circle"'))
  assert.ok(circle, '缺少圆形进度示例')
  assert.match(circle, /:width="[1-9]\d*"/)
  for (const tag of progressTags) {
    const size = tag.match(/\bsize="([^"]+)"/)?.[1]
    if (size) assert.ok(['mini', 'small', 'medium', 'large'].includes(size), tag)
  }
})

test('暗色选中控件移除投影，保留键盘焦点', async () => {
  const theme = await readProject('src/arco-theme.css')
  const darkRules = [...theme.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) => selector.includes('body[arco-theme="dark"]'))
  for (const state of ['radio-button.arco-radio-checked', 'radio-checked .arco-radio-icon',
    'checkbox-checked .arco-checkbox-icon', 'checkbox-indeterminate .arco-checkbox-icon',
    'switch', 'tabs-tab-active', 'pagination-item-active']) {
    assert.ok(darkRules.some(([, selector, declarations]) =>
      selector.includes(`.arco-${state}`) && /box-shadow:\s*none/.test(declarations)), state)
  }
  assert.match(cssText, /\.ag-btn:enabled:hover:is\([^{]*\[aria-current="page"\][^{]*\{[^}]*box-shadow: var\(--ag-shadow-hover\)/)
  assert.equal(kit.darkTokens['shadow-hover'], 'none')
  assert.match(cssText, /\.ag-btn:focus-visible[^{]*\{[^}]*outline: 2px solid/)
})

test('十一款配色的未选控件边界在常用底色上至少达到 3:1', () => {
  for (const palette of kit.palettes) {
    const effective = paletteTokens(palette)
    for (const surface of ['bg-ice', 'bg-field', 'panel']) {
      const ratio = contrastRatio(effective.line, effective[surface])
      assert.ok(ratio >= 3, `${palette.id} line / ${surface} = ${ratio}`)
    }
  }
})

test('每款配色在画布、环境光、输入底和面板上的文字与白字主按钮对比度达标', () => {
  assert.equal(kit.palettes.length, 11)
  for (const palette of kit.palettes) {
    const effective = paletteTokens(palette)
    for (const surface of ['bg-ice', 'bg-blue', 'bg-lilac', 'bg-field', 'panel']) {
      const background = effective[surface]
      assert.match(background, /^#[a-f\d]{6}$/i, `${palette.id}.${surface}`)
      for (const key of PALETTE_TEXT_KEYS) {
        const value = effective[key]
        assert.match(value, /^#[a-f\d]{6}$/i, `${palette.id}.${key}`)
        const ratio = contrastRatio(value, background)
        assert.ok(ratio >= 4.5, `${palette.id} ${key} / ${surface} = ${ratio}`)
      }
    }
    const white = effective['text-on-action']
    assert.match(white, /^#[a-f\d]{6}$/i, `${palette.id}.text-on-action`)
    assert.equal(white.toUpperCase(), '#FFFFFF')
    const stops = gradientStops(effective['gradient-action'], effective)
    assert.equal(stops.length, 2, `${palette.id} gradient-action 端点数量`)
    for (const stop of stops) {
      assert.match(stop, /^#[a-f\d]{6}$/i, `${palette.id} gradient-action 端点`)
      const ratio = contrastRatio(white, stop)
      assert.ok(ratio >= 4.5, `${palette.id} text-on-action / ${stop} = ${ratio}`)
    }
  }
})
