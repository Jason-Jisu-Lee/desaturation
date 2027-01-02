import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'
import { bodies } from './body.mjs'
import { backs, beards, fronts, glasses } from './hair.mjs'
import { features, heads } from './head.mjs'
import { N } from './part.mjs'
import { rooms } from './rooms.mjs'

const ACROSS = 8, groups = { rooms, backs, bodies, heads, ...features, beards, fronts, glasses }, list = Object.values(groups).flat(), down = Math.ceil(list.length / ACROSS), w = ACROSS * N, h = down * N
const raw = Buffer.alloc((w * 4 + 1) * h)
list.forEach((cell, k) => {
  for (let y = 0; y < N; y++) Buffer.from(cell.buffer, y * N * 4, N * 4).copy(raw, (Math.floor(k / ACROSS) * N + y) * (w * 4 + 1) + 1 + (k % ACROSS) * N * 4)
})
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), size = Buffer.alloc(4), crc = Buffer.alloc(4)
  size.writeUInt32BE(data.length)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([size, body, crc])
}
const head = Buffer.alloc(13)
head.writeUInt32BE(w, 0)
head.writeUInt32BE(h, 4)
head.set([8, 6, 0, 0, 0], 8)
writeFileSync('demo/people/people.png', Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]))
const first = {}
let from = 0
for (const [name, cells] of Object.entries(groups)) {
  first[name] = [from, cells.length]
  from += cells.length
}
writeFileSync('demo/people/parts.ts', `export const PARTS = ${JSON.stringify(first)}\n`)
console.log(list.length, 'parts', w, 'x', h, first)
