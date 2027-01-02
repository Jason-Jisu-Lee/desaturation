import { mkdirSync, writeFileSync } from 'node:fs'
import { png } from './kit.mjs'
import { tree } from './tree.mjs'
import { valley } from './valley.mjs'
import { world } from './world.mjs'

const grids = { 'One tree': tree, 'One day': valley, 'One world': world }, out = process.argv[2], baked = {}
for (const [name, draw] of Object.entries(grids)) {
  const p = draw(), file = png(p.w, p.h, p.done())
  if (p.ink.includes(-1)) throw Error(name + ' has empty pixels')
  baked[name] = 'data:image/png;base64,' + file.toString('base64')
  if (!out) continue
  mkdirSync(out, { recursive: true })
  writeFileSync(`${out}/${name}.png`, file)
  const turns = [0, 65, 130, 195], row = Buffer.alloc(p.w * turns.length * p.h * 4)
  turns.forEach((turn, k) => {
    const one = p.done(turn)
    for (let y = 0; y < p.h; y++) row.set(one.subarray(y * p.w * 4, (y + 1) * p.w * 4), (y * p.w * turns.length + k * p.w) * 4)
  })
  writeFileSync(`${out}/${name} turning.png`, png(p.w * turns.length, p.h, row))
}
writeFileSync('demo/grids/baked.js', `const baked = ${JSON.stringify(baked)}\n`)
