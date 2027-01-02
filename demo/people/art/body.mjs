import { bump, MAT, part } from './part.mjs'

const top = a => a < 8 ? 29 : a < 27 ? 29 + ((a - 8) / 19) ** 1.15 * 8.5 : 37.5 + (a - 27) ** 1.75 * 0.24
const trunk = (u, v) => {
  const a = Math.abs(u), t = top(a)
  if (v < t || a > 45) return null
  const under = v - t
  return 15 * Math.sqrt(1 - (u / 47) ** 2) - 7 * Math.exp(-under / 3.2) + 1.3 * Math.sin(u * 0.16 + v * 0.35) * Math.min(1, under / 8) - 1.6 * bump(a, v, 30, 50, 2.2, 10)
}
const neck = (r, deep) => (u, v) => Math.hypot(u / r, (v - 26) / deep) < 1
const FADE = { dark: (u, v) => Math.max(0, v - 38) * 0.018 }
const torso = (open, mat = MAT.cloth, o = {}) => part().sculpt(mat, (u, v) => open(u, v) ? null : trunk(u, v), { gain: 0.9, ...FADE, ...o })
const ring = (p, open, grow) => p.sculpt(MAT.cloth, (u, v) => !open(u, v) && open(u / grow, 26 + (v - 26) / grow) && v > 27 ? 17 : null, { gain: 0.78, ...FADE })

const tee = neck(10, 9), low = neck(9, 8)

export const bodies = [
  ring(torso(tee), tee, 1.17).done(),
  torso(low).sculpt(MAT.cloth, (u, v) => {
    const r = Math.hypot(u / 19, (v - 27) / 11)
    return r < 1 && r > 0.5 && v > 23 ? 20 + 5 * Math.sin((r - 0.5) * 6.3) + 0.5 * Math.sin(u * 0.7) : null
  }, { gain: 0.95, edge: 1.5 }).rect(41, 78, 1, 13, MAT.white, 0.4).rect(54, 78, 1, 10, MAT.white, 0.4).done(),
  torso((u, v) => Math.abs(u) < 9 - (v - 27) * 0.72).sculpt(MAT.cloth, (u, v) => {
    const a = Math.abs(u), d = a - (9.4 - (v - 27) * 0.72)
    return d > -0.5 && d < 7.5 - (v - 27) * 0.35 && v > 26 && v < 42 ? 20 - d * 0.5 : null
  }, { gain: 1, edge: 2 }).rect(47, 84, 1, 12, MAT.inner, 0.1).done(),
  torso(() => false).sculpt(MAT.cloth, (u, v) => Math.abs(u) < 10 && v > 25.5 && v < 33 ? 11 * Math.sqrt(1 - (u / 10.8) ** 2) + (v < 28 ? 1 : 0) + 0.5 * Math.sin(u * 1.8) : null, { gain: 0.86 }).done(),
  torso(tee, MAT.inner).sculpt(MAT.cloth, (u, v) => Math.abs(u) > 9 + Math.max(0, v - 30) * 0.12 ? trunk(u, v) === null ? null : trunk(u, v) + 2.4 : null, { gain: 0.95, edge: 2, ...FADE }).sculpt(MAT.cloth, (u, v) => {
    const a = Math.abs(u), d = a - 8.6 - Math.max(0, v - 30) * 0.1
    return d > 0 && d < 7 - Math.abs(v - 36) * 0.45 && v > 27 && v < 50 ? 21 - d * 0.45 : null
  }, { gain: 1, edge: 2, ...FADE }).done(),
]
