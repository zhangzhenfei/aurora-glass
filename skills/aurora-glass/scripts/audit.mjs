import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'

const kit = JSON.parse(await readFile(new URL('../assets/aurora-glass.json', import.meta.url), 'utf8'))
const manifest = JSON.parse(await readFile(new URL('../assets/aurora-manifest.json', import.meta.url), 'utf8'))
const attributes = {
  palette: kit.palettes.map(palette => palette.id),
  mode: kit.guide.modes.map(mode => mode.id),
}
const variables = new Set(Array.from(kit.cssText.matchAll(/(--ag-[\w-]+)\s*:/g), match => match[1]))
const minimum = kit.typographyPolicy.minimumBodyPx

function inspect(file, source) {
  const findings = []
  const text = source.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, part => part.replace(/[^\n]/g, ' '))
  const report = (match, code, message, level = 'review') => {
    const line = text.slice(0, match.index).split('\n').length
    findings.push({ file, line, level, code, message })
  }
  for (const match of text.matchAll(/(?<![\w:-])data-ag-(palette|mode)\s*=\s*["']([\w-]+)["']/g)) {
    const [, kind, id] = match
    if (!attributes[kind].includes(id)) report(match, kind, `未知 data-ag-${kind} 值 ${id}`, 'error')
  }
  for (const match of text.matchAll(/var\(\s*(--ag-[\w-]+)/g)) {
    if (!variables.has(match[1])) report(match, 'variable', `规范中无 ${match[1]}，核对拼写或项目扩展`)
  }
  for (const match of text.matchAll(/(--ag-[\w-]+)\s*:/g)) {
    if (variables.has(match[1])) report(match, 'token-override', `复核 ${match[1]} 重定义，优先引入同版样式并映射到宿主变量`)
  }
  for (const match of text.matchAll(/\b(?:font-size|fontSize|font)\s*:\s*(?:[\d ]+\s+)?["']?(?:(\d+(?:\.\d+)?)px\b|var\(\s*--ag-size-(small|compact)\b)/g)) {
    const size = match[1] ? Number(match[1]) : kit.typeScale[match[2]][0]
    if (size < minimum) report(match, 'small', `${size}px，核实文字用途、行高与例外理由`)
  }
  for (const match of text.matchAll(/\bfontSize\s*:\s*(\d+(?:\.\d+)?)\s*(?=[,}])/g)) {
    if (Number(match[1]) < minimum) report(match, 'small', `${match[1]}px，核实文字用途、行高与例外理由`)
  }
  for (const match of text.matchAll(/\bag-meta\b/g)) report(match, 'metadata', '确认仅用于非关键元数据或徽标计数')
  if (file.endsWith('.vue') && text.includes('@arco-design/web-vue')) {
    for (const match of text.matchAll(/<(select|textarea|button|input)(?=\s|>)/g)) {
      report(match, 'arco-control', `检查新增 ${match[1]} 是否可复用 Arco 控件，保留有依据的原生例外`)
    }
  }
  for (const match of text.matchAll(/\bopacity\s*:\s*["']?(\d*\.?\d+)(%?)/g)) {
    if (Number(match[1]) < (match[2] ? 100 : 1)) report(match, 'opacity', '检查整体透明度是否影响文字与操作')
  }
  for (const match of text.matchAll(/(?:backdrop-filter|backdropFilter)\s*:\s*["']?[^;{}]*?blur\(\s*(?!var\()\d/g)) {
    report(match, 'blur', '检查自设模糊、嵌套玻璃与实底阅读区')
  }
  for (const match of text.matchAll(/(?:box-shadow|boxShadow)\s*:\s*(?!\s*none\b)\S/g)) {
    report(match, 'shadow', '检查字段聚焦是否叠加边框，暗色主操作是否有投影')
  }
  for (const match of text.matchAll(/\.arco-[\w-]+[^{}]*\{[^{}]*\b(?:padding|margin|height|width|font(?:-size)?|line-height|border-width)\s*:/g)) {
    report(match, 'arco-geometry', '核实适配层是否覆盖库原生布局或排版')
  }
  return findings.sort((first, second) => first.line - second.line)
}

const files = process.argv.slice(2)
try {
  if (!files.length) throw new Error('请指定要检查的源码文件，如 node audit.mjs Page.vue theme.css')
  const findings = []
  const skipped = []
  for (const file of files) {
    const source = await readFile(file, 'utf8')
    const name = basename(file)
    if (name.endsWith('.css') && Object.hasOwn(manifest.files, name) &&
        source === await readFile(new URL('../assets/' + name, import.meta.url), 'utf8')) {
      skipped.push(file)
      continue
    }
    findings.push(...inspect(file, source))
  }
  const errors = findings.filter(item => item.level === 'error').length
  console.log(JSON.stringify({ version: kit.version, scope: 'static', files, skipped, errors, review: findings.length - errors, findings }, null, 2))
  if (errors) process.exitCode = 1
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
