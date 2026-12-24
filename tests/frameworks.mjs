import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { compileScript, parse } from 'vue/compiler-sfc'
import { kit } from '../src/system.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = path.join(root, 'public')
const outDir = path.join(root, 'work/acceptance/frameworks')
const runtimeDir = path.join(root, 'work/acceptance/runtime')
const runtimeRequire = createRequire(path.join(runtimeDir, 'index.js'))
const install = 'npm install --prefix work/acceptance/runtime --offline --ignore-scripts --no-audit --no-fund --no-save --no-package-lock react@18.3.1 react-dom@18.3.1'
for (const request of ['react', 'react-dom/client']) {
  try { runtimeRequire.resolve(request) } catch { throw new Error('缺少隔离 React，请先运行：' + install) }
}
const [vueSource, reactSource, htmlSource, cssSource] = await Promise.all([
  readFile(path.join(publicDir, 'EmailForm.vue'), 'utf8'),
  readFile(path.join(publicDir, 'EmailForm.jsx'), 'utf8'),
  readFile(path.join(publicDir, 'index-aurora.html'), 'utf8'),
  readFile(path.join(publicDir, 'aurora-glass.css'), 'utf8'),
])
const { descriptor, errors } = parse(vueSource, { filename: 'EmailForm.vue' })
if (errors.length) throw new Error('Vue 示例解析失败：' + errors.join('；'))
const compiledVue = compileScript(descriptor, { id: 'aurora-email', inlineTemplate: true }).content
const rgb = value => 'rgb(' + value.slice(1).match(/../g).map(part => parseInt(part, 16)).join(', ') + ')'
const palettes = kit.palettes.map(p => {
  const v = { ...kit.tokens, ...(p.mode === 'dark' ? kit.darkTokens : {}), ...p.overrides }
  const g = v['gradient-action'].replace(/var\(--ag-([\w-]+)\)/g, (_, key) => v[key] || '')
  return { id: p.id, colors: [v['text-body'], v['bg-field'], v.line, v['text-on-action']].map(rgb), stops: [...new Set((g.match(/#[\da-f]{6}/gi) || []).map(rgb))] }
})

const harness = String.raw`
import { createApp, h, reactive } from 'vue'
import React from 'react'
import { createRoot } from 'react-dom/client'
import VueForm from 'virtual:vue'
import ReactForm from 'virtual:react'
const PALETTES = __PALETTES__
const KINDS = ['html', 'vue', 'react']
const WIDTHS = ['390px', '320px', '280px']
const frame = document.getElementById('html-frame')
const stages = [...document.querySelectorAll('[data-stage]')]
const errors = []
let done = 0
const assert = (ok, message) => { done++; if (!ok) errors.push(message) }
const paint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const frameReady = new Promise(resolve => {
  if (frame.contentDocument?.readyState === 'complete') resolve()
  else frame.addEventListener('load', resolve, { once: true })
})
const vueState = reactive({ palette: 'forest-dark' })
createApp({ render: () => h(VueForm, { palette: vueState.palette }) }).mount('#vue-mount')
const reactRoot = createRoot(document.getElementById('react-mount'))
const setPalette = id => {
  vueState.palette = id
  reactRoot.render(React.createElement(ReactForm, { palette: id }))
  frame.contentDocument?.querySelector('.ag-canvas')?.setAttribute('data-ag-palette', id)
}
const sample = kind => {
  const doc = kind === 'html' ? frame.contentDocument : document
  const canvas = (kind === 'html' ? doc : doc.getElementById(kind + '-mount'))?.querySelector('.ag-canvas')
  return canvas && { win: doc.defaultView, canvas, form: canvas.querySelector('form'), label: canvas.querySelector('.ag-label'), field: canvas.querySelector('.ag-field'), button: canvas.querySelector('button[type="reset"]') }
}
const resizeFrame = () => {
  const doc = frame.contentDocument
  if (doc?.documentElement) frame.style.height = Math.max(112, doc.documentElement.scrollHeight) + 'px'
}
async function verify() {
  await frameReady
  await paint()
  setPalette('forest-dark')
  await paint()
  for (const kind of KINDS) {
    const s = sample(kind)
    assert(Boolean(s?.form && s.field && s.button) && s.field.getBoundingClientRect().width > 0, kind + ': 未实际挂载')
    if (!s) continue
    for (const [name, node] of [['label', s.label], ['input', s.field], ['button', s.button]]) {
      assert(Boolean(node) && s.win.getComputedStyle(node).fontSize === '14px', kind + ' ' + name + ': 字号非14px')
    }
    s.field.value = 'qa@example.com'
    s.field.dispatchEvent(new s.win.Event('input', { bubbles: true }))
    s.field.dispatchEvent(new s.win.Event('change', { bubbles: true }))
    s.button.click()
    assert(s.field.value === '', kind + ': 输入未重置')
  }
  for (const palette of PALETTES) {
    setPalette(palette.id)
    await paint()
    const signatures = []
    for (const kind of KINDS) {
      const s = sample(kind)
      if (!s?.field || !s.button) {
        assert(false, kind + ' ' + palette.id + ': 元素缺失')
        continue
      }
      const cs = s.win.getComputedStyle(s.canvas)
      const fs = s.win.getComputedStyle(s.field)
      const bs = s.win.getComputedStyle(s.button)
      const issues = []
      if (cs.color !== palette.colors[0]) issues.push('文字色 ' + cs.color)
      if (fs.backgroundColor !== palette.colors[1]) issues.push('输入底色 ' + fs.backgroundColor)
      if (fs.borderTopColor !== palette.colors[2]) issues.push('输入描边 ' + fs.borderTopColor)
      if (bs.color !== palette.colors[3]) issues.push('按钮文字 ' + bs.color)
      for (const stop of palette.stops) if (!bs.backgroundImage.includes(stop)) issues.push('按钮渐变缺少 ' + stop)
      assert(!issues.length, kind + ' ' + palette.id + ': ' + issues.join('；'))
      signatures.push([cs.color, cs.backgroundImage, fs.backgroundColor, fs.borderTopColor, bs.color, bs.backgroundImage].join('|'))
    }
    assert(signatures.length === 3 && signatures.every(value => value === signatures[0]), palette.id + ': 三框架样式不一致')
  }
  for (const width of WIDTHS) {
    for (const stage of stages) { stage.style.width = width; stage.style.maxWidth = 'none' }
    await paint()
    resizeFrame()
    await paint()
    for (const kind of KINDS) {
      const s = sample(kind)
      if (!s?.field) {
        assert(false, kind + ' ' + width + ': 元素缺失')
        continue
      }
      const issues = []
      let left = 0
      let right = 0
      if (kind === 'html') {
        const doc = s.win.document
        right = doc.documentElement.clientWidth
        if (doc.documentElement.scrollWidth > right + 1) issues.push('文档 scrollWidth ' + doc.documentElement.scrollWidth + ' > ' + right)
        if (doc.body.scrollWidth > doc.body.clientWidth + 1) issues.push('body scrollWidth ' + doc.body.scrollWidth + ' > ' + doc.body.clientWidth)
      } else {
        const stage = s.canvas.closest('[data-stage]')
        const rect = stage.getBoundingClientRect()
        left = rect.left
        right = rect.right
        if (stage.scrollWidth > stage.clientWidth + 1) issues.push('容器 scrollWidth ' + stage.scrollWidth + ' > ' + stage.clientWidth)
      }
      for (const node of [s.canvas, s.form, s.label, s.field, s.button]) {
        if (!node) continue
        const rect = node.getBoundingClientRect()
        if (rect.left < left - 1 || rect.right > right + 1) issues.push('元素越界 ' + Math.round(rect.left) + '..' + Math.round(rect.right))
      }
      if (s.canvas.scrollWidth > s.canvas.clientWidth + 1) issues.push('画布 scrollWidth ' + s.canvas.scrollWidth + ' > ' + s.canvas.clientWidth)
      assert(!issues.length, kind + ' ' + width + ': ' + issues.join('；'))
    }
  }
  for (const stage of stages) { stage.style.width = ''; stage.style.maxWidth = '' }
  setPalette('forest-dark')
  await paint()
  resizeFrame()
}
verify().catch(error => errors.push(String(error?.stack || error))).finally(() => {
  document.getElementById('result').textContent = '完成 ' + done + ' / 异常 ' + errors.length
  document.getElementById('errors').textContent = errors.join('\n')
})
`.replace('__PALETTES__', JSON.stringify(palettes))

const page = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aurora Glass · 实际框架挂载</title>
<link rel="stylesheet" href="./aurora-glass.css">
<style>
  body{margin:0;padding:16px;background:#eef1f6;color:#23272f;font:14px/22px system-ui,sans-serif}
  main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;max-width:1280px;margin:0 auto}
  section{min-width:0;padding:10px;border:1px solid #d9dee8;border-radius:12px;background:#fff}
  h2{margin:0 0 8px;font-size:16px;line-height:24px}.stage{width:100%;max-width:100%;border-radius:10px;box-shadow:0 0 0 1px #cfd6e4}
  iframe{display:block;width:100%;height:112px;border:0}#vue-mount,#react-mount{min-height:112px}
  output,pre{max-width:1280px;margin:12px auto 0}output{display:block;font-weight:600}pre{margin-top:8px;white-space:pre-wrap;overflow-wrap:anywhere;color:#ac2247;font:12px/18px ui-monospace,monospace}pre:empty{display:none}
  @media(max-width:820px){main{grid-template-columns:1fr}}
</style>
<main>
  <section><h2>原生 HTML</h2><div class="stage" data-stage><iframe id="html-frame" src="./index-aurora.html" title="原生 HTML 示例"></iframe></div></section>
  <section><h2>Vue 3</h2><div class="stage" data-stage><div id="vue-mount"></div></div></section>
  <section><h2>React 18</h2><div class="stage" data-stage><div id="react-mount"></div></div></section>
</main>
<output id="result">校验中…</output>
<pre id="errors"></pre>
<script src="./bundle.js"></script>
</body>
</html>
`

const virtual = {
  name: 'framework-examples',
  setup(plugin) {
    plugin.onResolve({ filter: /\.css$/ }, () => ({ path: 'empty.css', namespace: 'empty' }))
    plugin.onResolve({ filter: /^virtual:(vue|react)$/ }, args => ({ path: args.path, namespace: 'example' }))
    plugin.onLoad({ filter: /.*/, namespace: 'example' }, args => ({ contents: args.path === 'virtual:vue' ? compiledVue : reactSource, loader: args.path === 'virtual:vue' ? 'js' : 'jsx', resolveDir: root }))
    plugin.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: '', loader: 'js' }))
  },
}
await mkdir(outDir, { recursive: true })
for (const [file, contents] of [['index.html', page], ['index-aurora.html', htmlSource], ['aurora-glass.css', cssSource]]) {
  await writeFile(path.join(outDir, file), contents)
}
await build({
  stdin: { contents: harness, resolveDir: root, sourcefile: 'frameworks-entry.js', loader: 'js' },
  bundle: true, format: 'iife', platform: 'browser', target: ['es2020'],
  outfile: path.join(outDir, 'bundle.js'),
  nodePaths: [path.join(runtimeDir, 'node_modules'), path.join(root, 'node_modules')],
  define: { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' },
  plugins: [virtual],
})
console.log('已生成 work/acceptance/frameworks/index.html（HTML + Vue + React）')
