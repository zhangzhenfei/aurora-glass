export const integration = {
  cssFile: 'aurora-glass.css',
  tokensFile: 'aurora-tokens.css',
  manifestFile: 'aurora-manifest.json',
  exampleFiles: { html: 'index-aurora.html', vue: 'EmailForm.vue', react: 'EmailForm.jsx', css: 'project-theme.css' },
  paletteAttribute: 'data-ag-palette',
  examples: {
    html: `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aurora Glass · 工作邮箱</title>
<link rel="stylesheet" href="./aurora-glass.css">
<body style="margin:0">
<section class="ag-canvas" data-ag-palette="forest-dark" style="padding:var(--ag-space-24)">
  <form class="ag-glass ag-g2 ag-form-row" style="padding:var(--ag-space-16)">
    <label class="ag-label">工作邮箱
      <input class="ag-field" type="email" name="email">
    </label>
    <button class="ag-btn ag-primary" type="reset">重置</button>
  </form>
</section>
</body>
</html>`,
    vue: `<script setup>
import './aurora-glass.css'
defineProps({ palette: { type: String, default: 'forest-dark' } })
</script>

<template>
  <section class="ag-canvas" :data-ag-palette="palette" style="padding:var(--ag-space-24)">
    <form class="ag-glass ag-g2 ag-form-row" style="padding:var(--ag-space-16)">
      <label class="ag-label">工作邮箱
        <input class="ag-field" type="email" name="email">
      </label>
      <button class="ag-btn ag-primary" type="reset">重置</button>
    </form>
  </section>
</template>`,
    react: `import React from 'react'
import './aurora-glass.css'

export default function EmailForm({ palette = 'forest-dark' }) {
  return (
    <section className="ag-canvas" data-ag-palette={palette} style={{ padding: 'var(--ag-space-24)' }}>
      <form className="ag-glass ag-g2 ag-form-row" style={{ padding: 'var(--ag-space-16)' }}>
        <label className="ag-label">工作邮箱
          <input className="ag-field" type="email" name="email" />
        </label>
        <button className="ag-btn ag-primary" type="reset">重置</button>
      </form>
    </section>
  )
}`,
    css: `@import "./aurora-tokens.css";

[data-ag-palette] .project-card {
  color: var(--ag-text-body);
  background: var(--ag-panel);
  border-color: var(--ag-g2-border);
  border-radius: var(--ag-g2-radius);
  box-shadow: var(--ag-g2-shadow);
}
@supports (backdrop-filter: blur(1px)) {
  @media not (prefers-reduced-transparency: reduce) {
    [data-ag-palette] .project-card {
      background: var(--ag-g2-fill);
      backdrop-filter: blur(var(--ag-g2-blur)) saturate(var(--ag-glass-saturation));
    }
  }
}
[data-ag-palette] .project-primary:enabled {
  color: var(--ag-button-text);
  background: var(--ag-button-bg) border-box;
  border-color: transparent;
  box-shadow: var(--ag-shadow-action);
}`,
  },
}
