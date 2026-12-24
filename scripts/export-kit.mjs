import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { kit, tokens, cssText } from '../src/system.js'
import { tokensCss, singlePaletteCss } from '../src/tokens.js'

const arcoThemeCss = await readFile(new URL('../src/arco-theme.css', import.meta.url), 'utf8')
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
if (pkg.version !== kit.version) throw new Error('package.json 和设计规范的版本不一致')

function cssSize(...files) {
  const raw = files.reduce((total, file) => total + Buffer.byteLength(file), 0)
  const gzip = files.reduce((total, file) => total + gzipSync(file, { level: 6 }).length, 0)
  return { raw: (raw / 1024).toFixed(1), gzip: (gzip / 1024).toFixed(1) }
}

const foundation = {}
for (const [key, value] of Object.entries(tokens)) {
  if (/^#[\da-f]{6}$/i.test(value)) {
    const components = value.slice(1).match(/../g).map(pair => Number.parseInt(pair, 16) / 255)
    foundation[key] = { $type: 'color', $value: { colorSpace: 'srgb', components, hex: value } }
  } else if (/^\d+(px|ms)$/.test(value)) {
    const unit = value.slice(-2)
    foundation[key] = { $type: unit === 'ms' ? 'duration' : 'dimension', $value: { value: Number.parseInt(value), unit } }
  } else if (value.startsWith('cubic-bezier(')) {
    foundation[key] = { $type: 'cubicBezier', $value: value.slice(13, -1).split(',').map(Number) }
  } else if (key.startsWith('weight-')) {
    foundation[key] = { $type: 'fontWeight', $value: Number(value) }
  }
}
for (const [key, value] of Object.entries(tokens)) {
  const target = value.match(/^var\(--ag-([\w-]+)\)$/)?.[1]
  if (foundation[target]) foundation[key] = { $type: foundation[target].$type, $value: `{${target}}` }
}

const { integration, palettes, version } = kit
const manifest = {
  version,
  entries: {
    tokens: [integration.tokensFile],
    glass: [integration.cssFile],
    arco: [integration.cssFile, kit.arco.cssFile],
  },
  examples: integration.exampleFiles,
  palettes: {},
  typographyPolicy: kit.typographyPolicy,
  files: {},
}
const outputs = {
  'aurora-glass.json': kit,
  'foundation.tokens.json': foundation,
  [kit.integration.cssFile]: cssText,
  [kit.integration.tokensFile]: tokensCss,
  'aurora-arco.css': arcoThemeCss,
}
for (const [kind, file] of Object.entries(integration.exampleFiles)) outputs[file] = integration.examples[kind]
for (const palette of palettes) {
  const file = `aurora-glass.${palette.id}.css`
  manifest.palettes[palette.id] = file
  outputs[file] = singlePaletteCss(palette)
}
const generated = new Map()
for (const [file, content] of Object.entries(outputs)) {
  const source = typeof content === 'string' ? content : JSON.stringify(content, null, 2)
  manifest.files[file] = { bytes: Buffer.byteLength(source), gzipBytes: gzipSync(source, { level: 6 }).length }
  generated.set(file, source)
}
const manifestSource = JSON.stringify(manifest, null, 2) + '\n'
for (const [file, source] of generated) {
  await writeFile(new URL(`../public/${file}`, import.meta.url), source)
}
await writeFile(new URL(`../public/${integration.manifestFile}`, import.meta.url), manifestSource)

const skillAssetsUrl = new URL('../skills/aurora-glass/assets/', import.meta.url)
await mkdir(skillAssetsUrl, { recursive: true })
await writeFile(new URL(integration.manifestFile, skillAssetsUrl), manifestSource)
for (const file of Object.keys(manifest.files)) {
  const source = generated.get(file)
  if (source === undefined) throw new Error(`清单声明的资源不存在: ${file}`)
  await writeFile(new URL(file, skillAssetsUrl), source)
}
const cssSizes = {
  tokens: cssSize(tokensCss),
  glass: cssSize(cssText),
  adapter: cssSize(arcoThemeCss),
  arco: cssSize(cssText, arcoThemeCss),
  palettes: Object.fromEntries(Object.entries(manifest.palettes).map(([id, file]) => [id, cssSize(outputs[file])])),
}
await writeFile(new URL('../src/shared/cssSizes.json', import.meta.url), JSON.stringify(cssSizes, null, 2) + '\n')
console.log(`Aurora Glass ${kit.version} · ${kit.components.length} components · ${Object.keys(tokens).length} CSS variables · ${Object.keys(foundation).length} typed tokens · Arco Vue ${kit.arco?.components ? Object.keys(kit.arco.components).length : 0} examples`)
