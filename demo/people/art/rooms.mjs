import { MAT, N, part, rough } from './part.mjs'

const wall = (t = 0.32) => part().rect(0, 0, N, N, MAT.room, t).rect(0, 0, N, 7, MAT.room, t - 0.12)
const glow = (p, cx, cy, rx, ry) => {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = Math.hypot((x - cx) / rx, (y - cy) / ry)
    if (r < 1) p.dot(x, y, MAT.room, 0.32, r < 0.45 ? 3 : r < 0.72 ? 2 : 1)
  }
  return p
}

const pane = () => {
  const p = wall().rect(56, 10, 36, 46, MAT.room, 0.55).rect(59, 13, 30, 40, MAT.night, 0.3)
  for (let x = 59; x < 89; x += 5) {
    const top = 34 + Math.floor(rough(x, 3) * 12)
    p.rect(x, top, 5, 53 - top, MAT.night, 0.05)
    for (let y = top + 2; y < 52; y += 3) for (const k of [1, 3]) if (rough(x + k, y) > 0.62) p.dot(x + k, y, MAT.lamp, 0.45)
  }
  return p.rect(73, 13, 2, 40, MAT.room, 0.55).rect(59, 31, 30, 2, MAT.room, 0.55).rect(54, 56, 40, 3, MAT.room, 0.66)
}
const shelf = () => {
  const p = wall()
  for (const [y, from] of [[22, 2], [44, 2], [66, 2]]) {
    p.rect(from, y, 26, 2, MAT.room, 0.62)
    for (let x = from + 1; x < 26;) {
      const w = 2 + Math.floor(rough(x, y) * 3), h = 9 + Math.floor(rough(y, x) * 8)
      p.rect(x, y - h, w, h, MAT.room, rough(x + 1, y) > 0.5 ? 0.45 : 0.18)
      if (w > 2) p.rect(x, y - h + 2, w, 1, MAT.room, 0.58)
      x += w + (rough(x, y + 2) > 0.8 ? 3 : 0)
    }
  }
  return p
}
const lamp = () => glow(wall(), 12, 40, 30, 32).rows(5, 30, ['....######....', '...########...', '...########...', '..##########..', '..##########..', '.############.'], { '#': [MAT.lamp, 0.75] }).rect(11, 36, 2, 26, MAT.room, 0.08).rect(0, 62, 26, 3, MAT.room, 0.6, 2).rect(0, 65, 26, 31, MAT.room, 0.16)
const door = () => wall().rect(66, 14, 24, 82, MAT.room, 0.14).rect(68, 16, 20, 80, MAT.room, 0.5).rect(84, 16, 4, 80, MAT.lamp, 0.45).rect(71, 21, 9, 24, MAT.room, 0.4).rect(71, 51, 9, 28, MAT.room, 0.4).rect(81, 49, 2, 3, MAT.room, 0.8)
const frames = () => wall().rect(6, 14, 17, 22, MAT.room, 0.66).rect(8, 16, 13, 18, MAT.room, 0.2).rect(10, 26, 9, 8, MAT.room, 0.42).rect(72, 18, 20, 15, MAT.room, 0.66).rect(74, 20, 16, 11, MAT.room, 0.24).rect(74, 27, 16, 4, MAT.room, 0.44).rect(78, 40, 11, 13, MAT.room, 0.66).rect(80, 42, 7, 9, MAT.room, 0.18)
const bulbs = () => {
  const p = wall()
  for (let x = 0; x < N; x++) {
    const y = Math.round(10 + 7 * Math.sin((x % 32) / 32 * Math.PI))
    p.dot(x, y, MAT.room, 0.1)
    if (x % 8 === 4) p.rect(x - 2, y, 5, 5, MAT.room, 0.32, 2).rect(x, y + 1, 2, 2, MAT.lamp, 0.9)
  }
  return p
}
const plant = () => {
  const p = wall().rect(74, 76, 16, 20, MAT.room, 0.6)
  for (const [x, y, tip, h] of [[81, 76, -13, 36], [82, 76, 2, 44], [83, 76, 12, 32], [80, 76, -18, 20], [84, 76, 15, 18]]) for (let k = 0; k <= h; k++) {
    const t = k / h, w = Math.round(1 + 3.4 * Math.sin(Math.PI * Math.min(1, t * 1.1)))
    p.rect(Math.round(x + tip * t * t) - (w >> 1), y - k, w, 1, MAT.room, t > 0.25 && w > 2 ? 0.14 : 0.1)
    if (w > 2) p.dot(Math.round(x + tip * t * t), y - k, MAT.room, 0.5)
  }
  return p
}
const blinds = () => {
  const p = wall().rect(2, 8, 28, 52, MAT.room, 0.55)
  for (let y = 11; y < 57; y++) p.rect(5, y, 22, 1, y % 4 === 0 ? MAT.lamp : MAT.room, y % 4 === 0 ? 0.28 : 0.2)
  return p
}

export const rooms = [pane, shelf, lamp, door, frames, bulbs, plant, blinds].map(draw => draw().done())
