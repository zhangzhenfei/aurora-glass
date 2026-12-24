import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { kit } from '../src/system.js'

const root = new URL('../', import.meta.url)
const publicUrl = new URL('public/', root)
const skillAssets = new URL('skills/aurora-glass/assets/', root)
const readPublic = file => readFile(new URL(file, publicUrl))
const readAsset = file => readFile(new URL(file, skillAssets))
const readAssetText = async file => (await readAsset(file)).toString('utf8')

test('技能资源目录只包含清单及其声明的文件，且无软链', async () => {
  const manifest = JSON.parse(await readAssetText(kit.integration.manifestFile))
  const entries = await readdir(skillAssets, { withFileTypes: true })
  assert.ok(entries.every(entry => !entry.isSymbolicLink()), 'assets 不应包含软链')
  assert.ok(entries.every(entry => entry.isFile()), 'assets 不应包含目录')
  const expected = [kit.integration.manifestFile, ...Object.keys(manifest.files)].sort()
  assert.deepEqual(entries.map(entry => entry.name).sort(), expected)
})

test('技能清单和每个资源与 public 逐字节一致，版本与 kit 相符', async () => {
  const publicManifest = await readPublic(kit.integration.manifestFile)
  const assetManifest = await readAsset(kit.integration.manifestFile)
  assert.ok(assetManifest.equals(publicManifest), '技能清单应与 public 清单逐字节一致')
  const manifest = JSON.parse(assetManifest.toString('utf8'))
  assert.equal(manifest.version, kit.version)
  for (const file of Object.keys(manifest.files)) {
    assert.ok((await readAsset(file)).equals(await readPublic(file)), `${file} 应与 public 逐字节一致`)
  }
})

test('技能 CSS 与示例运行时无外部资源依赖', async () => {
  const manifest = JSON.parse(await readAssetText(kit.integration.manifestFile))
  const available = new Set(Object.keys(manifest.files))
  for (const file of available) {
    if (!/\.(?:css|html|vue|jsx)$/.test(file)) continue
    const text = await readAssetText(file)
    assert.doesNotMatch(text, /https?:\/\//i, `${file} 不应包含外部 URL`)
    const refs = [
      ...text.matchAll(/@import\s+(?:url\(\s*)?['"]([^'"]+)['"]/g),
      ...text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g),
      ...text.matchAll(/\b(?:src|href|poster|srcset)\s*=\s*['"]([^'"]+)['"]/g),
      ...text.matchAll(/\bimport\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g),
    ].map(match => match[1].trim()).filter(ref => !ref.startsWith('#') && !ref.startsWith('data:'))
    for (const ref of refs) {
      assert.ok(!/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(ref), `${file} 不应依赖外部资源: ${ref}`)
      if (!ref.startsWith('.')) continue
      const target = ref.replace(/^\.\//, '').split(/[?#]/)[0]
      assert.ok(available.has(target), `${file} 引用的 ${ref} 应为清单内本地资源`)
    }
  }
})
