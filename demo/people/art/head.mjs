import { bump, CX, CY, MAT, mixed, part } from './part.mjs'

const JAWS = [
  [17, [[0, 1], [8, 0.97], [13, 0.88], [18, 0.67], [21.5, 0.44], [23.6, 0.24], [24.4, 0]]],
  [18, [[0, 1], [8, 1], [14, 0.92], [18.5, 0.73], [21.5, 0.5], [23.4, 0.28], [24, 0]]],
  [17.5, [[0, 1], [8, 0.98], [15, 0.93], [19, 0.79], [22.5, 0.53], [24.6, 0.34], [25.2, 0]]],
  [16, [[0, 1], [8, 0.95], [14, 0.84], [20, 0.62], [24, 0.4], [26, 0.22], [26.8, 0]]],
]

export const wide = (k, v) => {
  const [w, jaw] = JAWS[k]
  return v <= 0 ? v < -24 ? 0 : w * (1 - (-v / 24) ** 2.4) ** (1 / 2.2) : w * mixed(jaw, v)
}

const face = k => (u, v) => {
  const w = wide(k, v), a = Math.abs(u)
  if (w < 1 || a > w) return null
  const round = 15 * Math.sqrt(Math.max(0, 1 - (u / (w + 0.6)) ** 2)) * Math.max(0.05, 1 - (v / 30) ** 2) ** 0.5
  return round
    + 1.5 * bump(a, v, 8, -6, 6, 2) - 2.7 * bump(a, v, 7.6, -0.6, 4.6, 2.7) + 1.3 * bump(a, v, 8, 1.2, 3.6, 2)
    + 1.9 * bump(u, v, 0, 2.5, 2.6, 6.5) + 3.8 * bump(u, v, 0, 9, 2.7, 2.4) + 1.9 * bump(a, v, 3.2, 10, 1.5, 1.4)
    + 1.6 * bump(a, v, 10, 7.5, 4.4, 4) - 0.9 * bump(a, v, 7.5, 13, 2, 3.4)
    + 1.1 * bump(u, v, 0, 14.6, 4.6, 1.1) - 1.2 * bump(u, v, 0, 16, 5.4, 0.8) + 1.5 * bump(u, v, 0, 17.6, 3.6, 1.2)
    - 0.9 * bump(u, v, 0, 19.8, 4.4, 1) + 1.5 * bump(u, v, 0, 22.2, 4, 1.9)
}

const head = k => {
  const w = JAWS[k][0], p = part()
  p.sculpt(MAT.skin, (u, v) => Math.abs(u) < 7.6 + Math.max(0, v - 26) * 0.55 && v > 12 && v < 40 ? 7 * Math.sqrt(1 - (u / (8 + Math.max(0, v - 26) * 0.6)) ** 2) : null, { gain: 0.72, dark: (u, v) => 0.3 * bump(u, v, 0, 23, 12, 6) })
  p.sculpt(MAT.skin, (u, v) => {
    const a = (Math.abs(u) - w - 0.6) / 2.9, b = (v - 3.4) / 5.4, r = a * a + b * b
    return r < 1 ? 3 * Math.sqrt(1 - r) - 1.6 * Math.exp(-r * 5) : null
  }, { gain: 0.62 })
  p.sculpt(MAT.skin, face(k), { gain: 1.04, rims: u => Math.abs(u) > 10, dark: (u, v) => 0.12 * bump(Math.abs(u), v, 7.8, -3, 5, 1.6) + 0.1 * bump(u, v, 0, 12, 3.5, 0.9) })
  for (const s of [-1, 1]) p.dot(Math.round(CX + s * 2.5), CY + 11, MAT.skin, 0.12)
  return p.done()
}

const both = (p, rows, top, keys, half = 8) => {
  const w = rows[0].length, left = Math.round(CX - half - (w - 1) / 2), right = 96 - left - w
  return p.rows(left, top, rows, keys).rows(right, top, rows.map(r => [...r].reverse().join('')), keys)
}
const EYE = { w: [MAT.white, 0.8], W: [MAT.white, 0.5], l: [MAT.lash, 0.3], c: [MAT.skin, 0.3], d: [MAT.skin, 0.44], h: [MAT.skin, 0.85] }

const eyes = [
  ['..ccccc..', '.........', '.lllllll.', 'lWWWWWWWl', '.wwwwwww.', '..wwwww..', '..ddddd..'],
  ['..ccccc..', '..lllll..', '.lWWWWWl.', 'lwwwwwwwl', '.wwwwwww.', '..wwwww..', '...ddd...'],
  ['.........', '..ccccc..', '.........', '.d.....d.', 'l.lllll.l', '.l.....l.', '..ddddd..'],
].map(rows => both(part(), rows, 39, EYE).done())

const B = { b: [MAT.hair, 0.55], B: [MAT.hair, 0.8] }
const brows = [
  ['..bbbbbb.', 'bBBbbb...', '.........'],
  ['...bbbb..', '.bbb..bb.', '.........'],
  ['.........', 'bbbbbbbbb', '.BBBBBB..'],
].map(rows => both(part(), rows, 34, B).done())

const M = { m: [MAT.lash, 0.1], n: [MAT.lip, 0.14], u: [MAT.lip, 0.42], U: [MAT.lip, 0.56], o: [MAT.lip, 0.74], s: [MAT.skin, 0.42] }
const mouths = [
  ['...uuuu...', '.uUUUUUUu.', '.nnnnnnnn.', '..oooooo..', '...ssss...'],
  ['...uuuu...', 'nuUUUUUUun', '.nnnnnnnn.', '..oooooo..', '...ssss...'],
  ['...uuuu...', '..uUUUUu..', '..nmmmmn..', '..uoooou..', '...ssss...'],
  ['..........', '..uUUUUu..', '.nnnnnnnn.', 'n.oooooo.n', '...ssss...'],
].map(rows => part().rows(43, CY + 14, rows, M).done())

export const heads = [0, 1, 2, 3].map(head)
export const features = { eyes, brows, mouths }
