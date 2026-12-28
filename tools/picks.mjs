import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const list = code => Function(code + '; return picks')(), file = 'demo/picks.js'
const now = list(readFileSync(file, 'utf8')), bad = []
let was = []
try {
  was = list(execFileSync('git', ['show', 'HEAD:' + file], { encoding: 'utf8', stdio: 'pipe' }))
} catch {}
for (const p of now) if (p.picked && !p.options.includes(p.picked)) bad.push(`"${p.key}" is closed with "${p.picked}", which is not one of its options`)
for (const old of was.filter(p => !p.picked)) {
  const p = now.find(p => p.key === old.key)
  if (!p) bad.push(`the open choice "${old.title}" disappeared before the CEO picked`)
  else if (!p.picked) for (const name of old.options) if (!p.options.includes(name)) bad.push(`"${name}" disappeared from the open choice "${old.title}"`)
}
if (bad.length) {
  console.error(bad.join('\n'))
  process.exit(1)
}
console.log('open choices ok:', now.filter(p => !p.picked).map(p => p.title).join(', ') || 'none')
