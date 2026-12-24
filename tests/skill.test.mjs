import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { kit } from '../src/system.js'

const skill = new URL('../skills/aurora-glass/', import.meta.url)
function command(script, ...args) {
  const path = fileURLToPath(new URL('scripts/' + script + '.mjs', skill))
  return spawnSync(process.execPath, [path, ...args], { encoding: 'utf8', cwd: new URL('./', import.meta.url) })
}

function result(status, script, ...args) {
  const run = command(script, ...args)
  assert.equal(run.status, status, run.stderr)
  const data = JSON.parse(run.stdout)
  assert.equal(data.version, kit.version)
  return data
}

test('场景按主任务提供流程、精确配色 ID 与点选组件，不默认加载 Arco', () => {
  for (const mode of kit.guide.modes) {
    const data = result(0, 'spec', mode.id, 'button')
    assert.deepEqual(data.mode, mode)
    assert.deepEqual(data.flow, kit.guide.flows.find(flow => flow.mode === mode.id))
    assert.deepEqual(data.components, kit.components.filter(component => component.id === 'button'))
    assert.deepEqual(data.palettes, kit.palettes.map(({ id, name, mode }) => ({ id, name, mode })))
    assert.equal(data.arco, undefined)
  }
})

test('Arco、文字角色和清单能按需单独查询，未知项显式拒绝', () => {
  const data = result(0, 'spec', 'business', 'input', '--arco')
  assert.deepEqual(data.arco, kit.guide.arco.rules)
  assert.deepEqual(data.components[0].example, kit.arco.components.input)
  const { typography } = result(0, 'spec', 'typography')
  assert.deepEqual(typography.roles, kit.textRoles)
  assert.deepEqual(typography.policy, kit.typographyPolicy)
  assert.deepEqual(result(0, 'spec', 'checklist').checklist, kit.guide.checklist)
  assert.equal(command('spec', 'business', 'unknown').status, 2)
  assert.equal(command('spec', 'invalid').status, 2)
})

test('故障样例识别错误配色并区分小字、语义、投影等待复核项，排除未改动的官方文件', () => {
  const page = 'skill-fixtures/review.html'
  const original = '../public/aurora-glass.css'
  const data = result(1, 'audit', page, original)
  assert.equal(data.scope, 'static')
  assert.deepEqual(data.skipped, [original])
  assert.ok(data.findings.every(item => item.file === page && item.line > 0))
  assert.deepEqual(data.findings.filter(item => item.level === 'error').map(item => item.code), ['palette'])
  const review = data.findings.filter(item => item.level === 'review').map(item => item.code).sort()
  assert.deepEqual(review, ['blur', 'metadata', 'metadata', 'opacity', 'shadow', 'shadow', 'small', 'variable'])
  assert.equal(data.review, review.length)
})

test('静态审查可读取多种宿主，不把动态属性当错色或把无输入当作通过', () => {
  const examples = Object.values(kit.integration.exampleFiles).map(file => '../public/' + file)
  const data = result(0, 'audit', ...examples, 'skill-fixtures/Review.vue')
  assert.equal(data.errors, 0)
  assert.ok(data.files.includes('../public/EmailForm.jsx'))
  assert.equal(command('audit').status, 2)
  assert.equal(command('audit', 'missing.vue').status, 2)
})

test('判别同名修改版样式、Arco 中新加的原生控件和有效映射', () => {
  const data = result(0, 'audit', 'skill-fixtures/aurora-tokens.css', 'skill-fixtures/Mixed.vue')
  assert.deepEqual(data.skipped, [])
  assert.deepEqual(data.findings.map(item => item.code), ['token-override', 'arco-control'])
  assert.ok(data.findings.every(item => item.level === 'review'))
})
