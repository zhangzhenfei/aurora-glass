import { readFile } from 'node:fs/promises'

const kit = JSON.parse(await readFile(new URL('../assets/aurora-glass.json', import.meta.url), 'utf8'))
const { version, guide } = kit
const [topic, ...args] = process.argv.slice(2)
const sections = {
  typography: { roles: kit.textRoles, scale: kit.typeScale, policy: kit.typographyPolicy },
  materials: guide.materials,
  layout: guide.layout,
  motion: guide.motion,
  rules: guide.rules,
  checklist: guide.checklist,
}

function select() {
  if (Object.hasOwn(sections, topic) && !args.length) return { version, [topic]: sections[topic] }
  const mode = guide.modes.find(item => item.id === topic)
  if (!mode) throw new Error(`主题可选 ${[...guide.modes.map(item => item.id), ...Object.keys(sections)].join(', ')}。仅场景支持附加组件 ID 或 --arco。`)
  const arco = args.includes('--arco')
  const ids = args.filter(id => id !== '--arco')
  const components = ids.map(id => {
    const component = kit.components.find(item => item.id === id)
    if (!component) throw new Error(`未知组件 ${id}。可选 ${kit.components.map(item => item.id).join(', ')}`)
    const { example, ...rules } = component
    return { ...rules, example: arco ? kit.arco.components[id] : example }
  })
  return {
    version, mode, flow: guide.flows.find(item => item.mode === topic),
    palettes: kit.palettes.map(({ id, name, mode }) => ({ id, name, mode })),
    arco: arco ? guide.arco.rules : undefined,
    components,
  }
}

try {
  console.log(JSON.stringify(select(), null, 2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
