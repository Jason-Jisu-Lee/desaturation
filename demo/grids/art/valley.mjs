import { clamp, hash2, mix, picture, valueNoise } from './kit.mjs'
import { fir, forest } from './pines.mjs'
import { stag } from './stag.mjs'

const W = 700, SUN = [440, 250, 41], FLOOR = 398
const blend = (a, b, t) => a.map((v, k) => mix(v, b[k], t))

export function valley() {
  const p = picture(W, W), { ramp, put, get } = p
  const SKY = ramp(Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    return t < 0.5 ? blend([312, 40, 30], [350, 52, 56], t * 2) : blend([350, 52, 56], [404, 92, 82], t * 2 - 1)
  }))
  const HALO = ramp([[396, 92, 80], [401, 95, 86], [405, 96, 90]]), DISC = ramp([[408, 95, 95]])
  const WISP = ramp([[338, 50, 58], [356, 62, 69], [376, 78, 78], [392, 90, 86]])
  const PEAK = ramp([[350, 34, 56], [358, 40, 62], [368, 50, 69], [384, 72, 78], [396, 88, 86]])
  const WATER = ramp([[345, 44, 46], [356, 52, 57], [368, 64, 66], [382, 80, 74], [396, 92, 82], [404, 96, 91]])
  const DARK = ramp([[288, 42, 7], [296, 40, 11], [310, 38, 18], [22 + 360, 74, 58]]), STAR = ramp([[350, 60, 84]])

  for (let y = 0; y < FLOOR; y++) for (let x = 0; x < W; x++) {
    const t = (y / 330) ** 0.94 * 16 + (valueNoise(x * 0.005, y * 0.04, 3) - 0.5) * 1.5 + (valueNoise(x * 0.024, y * 0.2, 4) - 0.5) * 0.5 - Math.abs(x - SUN[0]) / 260, d = Math.hypot(x - SUN[0], y - SUN[1]), r = SUN[2]
    put(x, y, d < r ? DISC[0] : d < r + 8 ? HALO[2] : d < r + 21 ? HALO[1] : d < r + 40 ? HALO[0] : SKY[clamp(Math.floor(t), 0, 16)])
  }
  for (let k = 0; k < 90; k++) {
    const x = Math.round(hash2(k, 1, 5) * W), y = Math.round(hash2(k, 2, 5) ** 1.5 * 150)
    put(x, y, STAR[0])
    if (hash2(k, 3, 5) > 0.82) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i, y + j, SKY[7])
  }
  for (const [y0, rise, thick, seed, from, to] of [[150, -78, 25, 11, -20, 560], [196, -50, 13, 17, 380, 740], [88, -34, 11, 23, 420, 720]]) for (let x = Math.max(0, from); x < Math.min(W, to); x++) {
    const u = (x - from) / (to - from), mid = y0 + rise * u ** 1.4 + 15 * Math.sin(u * 6 + seed), body = thick * Math.sin(Math.PI * u) ** 0.7
    for (let y = Math.round(mid - body * 1.5); y < mid + body; y++) {
      const a = (y - mid) / body, dense = (a < 0 ? 1 + a / 1.5 : 1 - a) * 1.1 + (valueNoise(x * 0.018 + y * 0.03, (y - mid) * 0.24, seed) - 0.62) * 1.5
      if (dense > 0.28) put(x, y, WISP[clamp(Math.floor((dense - 0.28) * 3.4) + (y > 120 ? 1 : 0), 0, 3)])
    }
  }

  const peaks = [[668, 214, 0.7], [60, 236, 0.66], [318, 232, 0.72], [214, 112, 0.86], [566, 176, 0.8]]
  const height = (x, [px, py, s]) => py + Math.abs(x - px) * s * (0.86 + 0.3 * valueNoise(x * 0.022, px, 8)) + 9 * (valueNoise(x * 0.09, px, 9) - 0.5) * Math.min(1, Math.abs(x - px) / 12)
  for (const peak of peaks) for (let x = 0; x < W; x++) {
    const [px, py] = peak
    for (let y = Math.round(height(x, peak)); y < FLOOR + 20; y++) {
      const down = y - py, spine = px + 22 * (valueNoise(y * 0.035, px, 12) - 0.5) * Math.min(1, down / 20) + down * 0.1, face = (x - spine) * Math.sign(SUN[0] - px), side = Math.sign(x - spine) || 1
      const rib = valueNoise((x - side * down * 0.62) * 0.062, y * 0.014 + px, 13), fine = valueNoise((x - side * down * 0.55) * 0.17, y * 0.05, 14)
      const lit = (face > 0 ? 2.9 : 0.9) + (rib - 0.5) * 2.6 + (fine - 0.5) * 1.3 + clamp((y - 270) / 90) * 1.2
      put(x, y, PEAK[clamp(Math.floor(lit), 0, 4)])
    }
  }

  const layer = (base, mist, warm, top, span, start = 0) => {
    const levels = Array.from({ length: 7 }, (_, m) => ramp([0, 1, 2, 3].map(k => {
      const own = k === 0 ? [base[0] - 5, base[1], base[2] * 0.82] : k === 1 ? base : blend(base, [388, 76, 68], k === 2 ? warm * 0.4 : warm)
      return blend(own, mist, m / 6.6)
    })))
    return (x, y, k) => {
      const m = start + clamp((y - top(x)) / span) * 6.4 + (valueNoise(x * 0.011, y * 0.045, 21) - 0.5) * 3.4 * clamp((y - top(x)) / span * 3)
      put(x, y, levels[clamp(Math.floor(m), 0, 6)][k])
    }
  }
  const open = x => Math.abs(x - 432) / 432, rough = (x, f, a, s) => (valueNoise(x * f, s, 30) - 0.5) * a + (valueNoise(x * f * 3.7, s, 31) - 0.5) * a * 0.3
  const one = x => 352 - 62 * open(x) ** 1.2 + rough(x, 0.014, 34, 1), two = x => 392 - 118 * open(x) ** 1.15 + rough(x, 0.012, 34, 2)
  forest(p, { top: one, bottom: FLOOR + 8, from: 6, to: 8, gap: 0.6, sun: SUN[0], seed: 41, tone: layer([356, 38, 58], [396, 84, 82], 0.24, one, 62) })
  forest(p, { top: two, bottom: FLOOR + 10, from: 10, to: 12, gap: 0.55, sun: SUN[0], seed: 42, tone: layer([344, 36, 46], [388, 72, 75], 0.26, two, 96) })

  const flow = y => {
    const t = clamp((y - FLOOR - 6) / (W - FLOOR - 6))
    return [436 + 58 * Math.sin(t ** 0.72 * 7.4 + 0.2) * (0.35 + t), 2.5 + 92 * t ** 1.55]
  }
  const wet = (x, y) => {
    if (y < FLOOR + 6) return false
    const [cx, half] = flow(y)
    return Math.abs(x - cx + (valueNoise(y * 0.09, 1, 33) - 0.5) * half * 0.3) < half
  }
  for (let y = FLOOR; y < W; y++) for (let x = 0; x < W; x++) if (wet(x, y)) {
    const [cx, half] = flow(y), t = (y - FLOOR) / (W - FLOOR), rim = (half - Math.abs(x - cx)) / (4 + half * 0.3)
    const tone = 4.4 - t * 2.5 - Math.abs(x - SUN[0]) / 130 + (valueNoise(x * 0.03, y * 0.34, 34) - 0.5) * 2.1 - (rim < 0.5 ? 1.2 : rim < 1 ? 0.5 : 0)
    put(x, y, WATER[clamp(Math.round(tone), 0, 4)])
  }
  const woods = [[346, 37, 46], [341, 37, 42], [336, 37, 37], [330, 37, 32], [324, 38, 27], [318, 38, 22]].map((c, i) => [0, 1, 2, 3, 4].map(fog => layer(c, [386 - i * 5, 72 - i * 5, 75 - i * 6], 0.2 + i * 0.06, () => 0, 1e6, fog)))
  forest(p, { top: x => FLOOR - 3 + 12 * valueNoise(x * 0.02, 2, 39), bottom: W, from: 13, to: 48, gap: 0.56, sun: SUN[0], seed: 43, skip: wet, tone: (x, y, k) => {
    const near = clamp(Math.floor((y - FLOOR) / 302 * 6 + valueNoise(x * 0.02, y * 0.03, 35) - 0.5), 0, 5)
    const drift = valueNoise(x * 0.006 + y * 0.004, y * 0.06, 36) * 0.75 + valueNoise(x * 0.028, y * 0.19, 38) * 0.25 - (y - FLOOR) / 1300
    woods[near][clamp(Math.floor((drift - 0.5) * 15), 0, 4)](x, y, k)
  } })
  for (let k = 0; k < 120; k++) {
    const t = hash2(k, 1, 37), y = Math.round(FLOOR + 10 + t * 290), [cx, half] = flow(y), long = Math.round(2 + hash2(k, 2, 37) * (3 + 15 * t)), x0 = Math.round(cx + (hash2(k, 3, 37) * 2 - 1) * half * 0.7)
    for (let i = 0; i < long; i++) if (WATER.includes(get(x0 + i, y))) put(x0 + i, y, WATER[5])
  }

  const near = x => 664 - 300 * Math.max(0, (Math.abs(x - 440) - (x < 440 ? 236 : 128)) / (x < 440 ? 204 : 312)) ** 1.05 + rough(x, 0.016, 30, 3)
  forest(p, { top: near, bottom: W, from: 34, to: 62, gap: 0.42, sun: SUN[0], seed: 44, tone: layer([312, 38, 17], [350, 44, 42], 0.44, near, 300) })

  const ground = x => x < 360 ? 592 + 10 * (valueNoise(x * 0.03, 5, 50) - 0.5) + 5 * (valueNoise(x * 0.12, 5, 51) - 0.5) + Math.max(0, x - 268) ** 1.45 * 0.34 + Math.max(0, 96 - x) * 0.25 : 702 - Math.max(0, x - 540) * 0.3
  const ink = (x, y, k) => put(x, y, DARK[k])
  fir(118, 690, 262, 9, SUN[0], ink)
  fir(596, 750, 262, 21, SUN[0], ink)
  for (let x = 0; x < W; x++) {
    const top = Math.round(ground(x))
    for (let y = top; y < W; y++) {
      const slab = y * 0.5 + x * 0.16 + 9 * valueNoise(x * 0.05, y * 0.03, 52), crack = slab / 9 % 1, slope = ground(x + 2) - ground(x - 2), deep = (y - top) / 90 + valueNoise(x * 0.06, y * 0.06, 54) * 0.7
      put(x, y, DARK[y < top + 1 || slope > 2 && y < top + 3 ? 3 : crack < 0.16 && deep < 0.75 ? 2 : crack < 0.6 && deep < 1.15 ? 1 : 0])
    }
    if (hash2(x, 1, 53) > 0.35 && x < 292) {
      const h = 2 + Math.floor(hash2(x, 2, 53) ** 2 * 9), lean = (hash2(x, 3, 53) - 0.35) * 0.9
      for (let j = 0; j < h; j++) put(x + lean * j, top - j, DARK[j > h * 0.55 ? 3 : 2])
    }
  }
  fir(30, 770, 540, 4, SUN[0], ink)
  fir(674, 790, 560, 15, SUN[0], ink)
  stag(214, Math.round(ground(214)) + 1, ink)
  for (const [x, y, s] of [[352, 176, 6], [372, 166, 5], [388, 180, 5], [334, 190, 4], [404, 169, 4], [366, 196, 4], [318, 181, 3]]) for (let i = -s; i <= s; i++) {
    const a = Math.abs(i) / s, j = Math.round(-Math.sin(a * 2.4) * s * 0.55)
    put(x + i, y + j, DARK[2])
    if (a < 0.6) put(x + i, y + j + 1, DARK[2])
  }
  return p
}
