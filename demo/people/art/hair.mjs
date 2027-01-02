import { bump, CX, CY, MAT, part, rough } from './part.mjs'
import { wide } from './head.mjs'

const skull = (u, v, d) => {
  const r = Math.hypot(u / (18 + d), (v + 4) / (20.5 + d))
  return r < 1 ? Math.sqrt(1 - r * r) * (16 + d) : null
}
const turn = (u, v, y = -4) => Math.atan2(v - y, u)
const comb = (phase, deep = 0.7) => deep * (Math.sin(phase) + 0.5 * Math.sin(phase * 2.3 + 1))

const fall = (half, top, end, freq = 1.5) => (u, v) => {
  const w = half(v), a = Math.abs(u)
  return v < top || v > end + 2.4 * Math.sin(u * 0.9) || a > w ? null : 9 * Math.sqrt(1 - (u / (w + 0.5)) ** 2) + comb(u * freq + v * 0.06)
}
const cap = (d, line, side, { freq = 9, deep = 0.7, rag = () => 0 } = {}) => (u, v) => {
  const a = Math.abs(u)
  if (v > line(u) && !(a > side[0](v) && v < side[1])) return null
  const z = v > -4 ? a < 18 + d + rag(u, v) ? 9 * Math.sqrt(1 - Math.min(1, a / (19 + d)) ** 2) : null : skull(u, v, d + rag(u, v))
  return z === null ? null : z + (v > -3 ? comb(u * 1.25 + v * 0.1, deep) : comb(turn(u, v, 6) * freq, deep))
}
const at = n => () => n
const ends = (p, draw, o = {}) => p.sculpt(MAT.hair, draw, { gain: 0.92, edge: 1.4, ...o })

const jag = (base, size, f) => u => base + size * Math.abs(((u * f) % 2 + 2) % 2 - 1)
const curls = (u, v, size = 5.2) => {
  const x = Math.floor(u / size), y = Math.floor(v / size)
  let best = 9
  for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) best = Math.min(best, Math.hypot(u / size - i - 0.2 - 0.6 * rough(i + 40, j), v / size - j - 0.2 - 0.6 * rough(j + 40, i)))
  return 4.4 * Math.sqrt(Math.max(0, 1 - best * best))
}

const styles = [
  { front: cap(1.6, u => -14 + 0.016 * u * u, [at(15), 1], { freq: 13, deep: 0.4 }) },
  { front: cap(4, u => u < -6 ? -15 + 0.07 * (u + 6) ** 2 : -15.5 + 0.34 * (u + 6), [at(15.6), 0], { freq: 7 }) },
  { back: fall(v => 22.5 - Math.max(0, v - 14) * 0.25, -14, 21), front: cap(4, jag(-8.5, 1.6, 0.34), [v => 14.6 - Math.max(0, v - 8) * 0.12, 19], { freq: 11 }) },
  { back: fall(v => 22 + Math.max(0, v) * 0.1, -14, 50), front: cap(3.4, u => -18.5 + 0.075 * u * u, [v => 14.4 + Math.max(0, v - 10) * 0.06, 46], { freq: 8 }) },
  { back: (u, v) => Math.hypot(u, v + 29.5) < 8 ? 7 * Math.sqrt(1 - (Math.hypot(u, v + 29.5) / 8.2) ** 2) + comb(u * 0.8 + v) : null, front: cap(1.8, u => -15 + 0.02 * u * u, [at(16), -2], { freq: 10 }) },
  { back: (u, v) => Math.hypot(u, v + 6) < 29 + 1.3 * Math.sin(turn(u, v) * 17) && v < 18 ? 14 * Math.sqrt(Math.max(0.02, 1 - (Math.hypot(u, v + 6) / 30) ** 2)) + curls(u, v) : null, front: (u, v) => v < -11.5 + 0.9 * Math.sin(u * 1.1) + 0.012 * u * u && Math.hypot(u, v + 6) < 26 ? 12 * Math.sqrt(1 - (Math.hypot(u, v + 6) / 28) ** 2) + curls(u, v) : null },
  { front: cap(0.4, u => -14.5 + 0.018 * u * u, [at(16), 0], { freq: 3, deep: 0.15 }), dim: 0.62 },
  { front: (u, v) => Math.abs(u) > 15.2 && v > -9 && v < 4 && Math.abs(u) < 19.4 ? 4 - (Math.abs(u) - 17) ** 2 * 0.5 + comb(v * 1.3, 0.4) : null },
  { front: cap(4.4, jag(-13.5, 3.6, 0.27), [at(15.4), 2], { freq: 6, deep: 1, rag: (u, v) => 2.6 * Math.abs(Math.sin(turn(u, v) * 6.5)) }) },
  { back: (u, v) => Math.hypot(u - 15 - (v - 8) * 0.14, 0) < 6.5 - Math.abs(v - 16) * 0.09 && v > -12 && v < 46 ? 6 + comb(u * 1.6 + v * 0.12) : null, front: cap(2, u => -16 + 0.03 * u * u, [at(16.2), -2], { freq: 12 }) },
  { wrap: true, back: (u, v) => Math.abs(u) < (v < 0 ? 23.5 * Math.sqrt(Math.max(0, 1 - (v / 29) ** 2)) : 23.5 + Math.min(4, Math.max(0, v - 22) * 0.6)) && v < 46 ? 9 * Math.sqrt(1 - Math.min(1, Math.abs(u) / 48) ** 2) + comb(u * 0.35 + v * 0.3, 0.9) : null, front: (u, v) => Math.hypot(u / 15, (v - 1.5) / (v < 1.5 ? 17.5 : 21.5)) > 1 && Math.abs(u) < (v < 0 ? 22 * Math.sqrt(Math.max(0, 1 - (v / 28) ** 2)) : 22 - Math.max(0, v - 20) * 0.35) && v < 40 ? 11 * Math.sqrt(1 - (u / 26) ** 2) + comb(Math.hypot(u, v - 2) * 0.9 + u * 0.1, 0.8) : null },
  { back: (u, v) => Math.abs(u) < 24 + 1.5 * Math.sin(v * 0.8) - Math.max(0, v - 10) * 0.3 && v > -18 && v < 24 + 2 * Math.sin(u) ? 9 + curls(u, v) : null, front: (u, v) => {
    const r = Math.hypot(u / 23.5, (v + 5) / 25.5) + 0.03 * Math.sin(turn(u, v) * 15), a = Math.abs(u)
    return r < 1 && (v < -10 + 1.6 * Math.sin(u * 0.8 + 1) || a > 14.8 && v < 15) ? 11 * Math.sqrt(1 - r * r) + curls(u, v) : null
  } },
  { back: fall(v => 23 + 1.6 * Math.sin(v * 0.24), -14, 47, 1.1), front: cap(4.6, u => -17 + 0.055 * (u - 5) ** 2, [v => 14.8 + 1.1 * Math.sin(v * 0.24), 42], { freq: 7 }) },
  { wrap: true, front: (u, v) => {
    const z = v > -14 ? Math.abs(u) < 20 && v < -8.5 ? 10 * Math.sqrt(1 - (u / 21) ** 2) + 1.2 : null : skull(u, v, 3.5)
    return z === null ? null : z + (v > -14 ? 0.7 * Math.sin(u * 1.5) : 0.35 * Math.sin(u * 0.75))
  } },
]

const EMPTY = part().done()
export const backs = styles.map(s => s.back ? part().sculpt(s.wrap ? MAT.wrap : MAT.hair, s.back, { gain: 0.5 }).done() : EMPTY)
export const fronts = styles.map(s => {
  const p = ends(part(), s.front, { gain: 0.9 * (s.dim ?? 1) })
  return (s.wrap ? part().sculpt(MAT.wrap, s.front, { gain: 0.95, edge: 1.4 }) : p).done()
})

const lips = (u, v) => Math.hypot(u / 6.4, (v - 16.2) / 2.7) < 1
const beard = (deep, top) => (u, v) => {
  const w = wide(2, v - 1.6 * deep), a = Math.abs(u)
  if (v < 11.4 || lips(u, v) || a > w + deep * 0.8 || v < top(a)) return null
  return 12 * Math.sqrt(Math.max(0, 1 - (u / (w + 2)) ** 2)) + 2 * bump(u, v, 0, 22, 5, 3) + 0.55 * Math.sin(u * 1.7 + v * 0.5) + 0.4 * rough(u, v)
}
export const beards = [
  part().sculpt(MAT.hair, beard(1.8, a => a < 7 ? 11.4 : a < 11 ? 15 : 20 - (a - 11) * 2.4), { gain: 0.8 }).done(),
  part().sculpt(MAT.hair, (u, v) => Math.abs(u) < 7.4 && v > 11.6 + Math.abs(u) * 0.12 && v < 14.4 + Math.abs(u) * 0.22 ? 5 - Math.abs(u) * 0.3 + 0.4 * Math.sin(u * 2) : null, { gain: 0.85 }).done(),
  part().sculpt(MAT.hair, (u, v) => Math.hypot(u / 7.6, (v - 18) / 7.6) < 1 && v > 11.8 && !lips(u, v) && (v < 15 || v > 18 || Math.abs(u) > 5.6) ? 6 - Math.abs(u) * 0.3 + 0.4 * Math.sin(u * 2 + v) : null, { gain: 0.78 }).done(),
]

const F = { f: [MAT.frame, 0.5], g: [MAT.glint, 0.8] }
const lens = rows => {
  const p = part(), w = rows[0].length, left = Math.round(CX - 8 - (w - 1) / 2), right = 96 - left - w
  p.rows(left, CY - 6, rows, F).rows(right, CY - 6, rows, F)
  for (let x = left + w; x < right; x++) p.dot(x, CY - 1, MAT.frame, 0.5)
  for (let k = 0; k < 5; k++) p.dot(left - 1 - k, CY - 2, MAT.frame, 0.3).dot(right + w + k, CY - 2, MAT.frame, 0.3)
  return p.done()
}
export const glasses = [
  lens(['...fffffff...', '..f.......f..', '.f.......g.f.', 'f.......g...f', 'f...........f', 'f...........f', 'f...........f', 'f...........f', '.f..g......f.', '..f.......f..', '...fffffff...']),
  lens(['fffffffffffff', 'f...........f', 'f........g..f', 'f.......g...f', 'f...........f', 'f...........f', 'f...........f', 'f..g........f', 'f...........f', '.fffffffffff.']),
]
