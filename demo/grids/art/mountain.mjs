import { clamp, hash2, mix, valueNoise } from './kit.mjs'
import { clump } from './leaves.mjs'

export const PEAK = [530, 262]
const LOW = 700, TALL = LOW - PEAK[1] + 2
const half = y => 58 + 210 * Math.log(TALL / Math.max(66, LOW - y))
const settle = y => y < 520 ? y : 520 + 90 * (1 - Math.exp((520 - y) / 90))
const STREAMS = [[-0.3, -0.58, 268, 1], [-0.85, -0.58, 430, 0.7], [-0.06, 0, 264, 1.5], [0.3, 0.03, 266, 0.9], [0.62, 0.52, 268, 1], [0.9, 0.52, 400, 0.7], [-0.2, -0.03, 420, 0.6]]
const LANES = STREAMS.map(([a, b, start, size], n) => y => {
  const t = clamp((y - start) / (LOW - start)), u = mix(a, b, t ** 0.8) + 0.13 * (valueNoise(y * 0.021, n * 5, 60) - 0.5) * (1 - t) + 0.03 * (valueNoise(y * 0.08, n, 61) - 0.5)
  return y < start ? null : [PEAK[0] + u * half(settle(y)), size * (2.2 + 9 * t ** 1.3) * clamp((y - start) / 70, 0.1) * (1 + clamp((y - 672) / 50) * 0.6), start > 300 ? 6 * (1 - clamp((y - start) / 60)) : 0]
})

export const stream = (x, y) => Math.min(...LANES.map(lane => {
  const at = lane(y)
  return at ? (Math.abs(x - at[0]) - at[1]) / (1 + at[1] * 0.1) + at[2] : 99
}))

export const slope = x => {
  const d = Math.max(0, Math.abs(x - PEAK[0]) - 58), rough = Math.min(1, d / 40)
  return LOW - (TALL - 2) * Math.exp(-d / 210) + (valueNoise(x * 0.03, 3, 62) - 0.5) * 22 * rough + (valueNoise(x * 0.13, 3, 63) - 0.5) * 7 + (d ? 0 : 7 * (1 - (Math.abs(x - PEAK[0]) / 58) ** 2))
}

export function mountain(p, rock, glow, flow) {
  const fold = (u, y) => valueNoise(u * 8 + 9 + 0.9 * valueNoise(u * 4, y * 0.012, 64), y * 0.0045, 65) + 0.45 * valueNoise(u * 21 + 40, y * 0.011, 66)
  const toneAt = (x, y) => {
    const u = (x - PEAK[0]) / half(y)
    return 2.7 + (fold(u + 0.035, y) - fold(u - 0.035, y)) * 8.5 - u * 0.95 + (valueNoise(x * 0.09 - y * 0.03, y * 0.05, 67) - 0.5) * 1.3
  }
  for (let x = 0; x < p.w; x++) for (let y = Math.round(slope(x)); y < LOW + 80; y++) p.put(x, y, rock[clamp(Math.round(toneAt(x, y)), 0, 6)])
  for (let y = 400, row = 0; y < LOW + 70; row++) {
    const t = clamp((y - 400) / (LOW - 400)), r = 2.2 + 4.6 * t
    for (let x = hash2(row, 1, 68) * r * 2; x < p.w; x += r * (1.1 + 1.3 * hash2(row, Math.round(x), 69))) {
      if (y < slope(x) + 2 || stream(x, y) < r + 1 || valueNoise(x * 0.016, y * 0.03, 70) > t * 1.5 - 0.1) continue
      clump(p, Math.round(x), Math.round(y), r * (0.75 + 0.5 * hash2(row, Math.round(x), 71)), clamp(toneAt(x, y) + 0.5, 0.6, 5), rock, row * 31 + Math.round(x))
    }
    y += r * 0.95
  }
  for (let x = 0; x < p.w; x++) for (let y = Math.max(PEAK[1], Math.round(slope(x))); y < LOW + 80; y++) {
    const d = stream(x, y)
    if (d < 0) p.put(x, y, flow[clamp(Math.round(2.3 - d * 0.75 + (valueNoise(x * 0.3, y * 0.07, 72) - 0.5) * 2.4), 1, 5)])
    else if (d < 1.6) p.put(x, y, glow[1])
    else if (d < 4 + 5 * valueNoise(x * 0.14, y * 0.1, 73)) p.put(x, y, glow[0])
  }
  for (let x = PEAK[0] - 47; x <= PEAK[0] + 47; x++) for (let y = Math.round(slope(x)) - 3; y < slope(x) + 2 + 5 * valueNoise(x * 0.16, 2, 75); y++) p.put(x, y, flow[y < slope(x) - 1 ? 4 : y < slope(x) + 3 ? 3 : 1])
  for (let k = 0; k < 64; k++) {
    const aim = (hash2(k, 1, 74) - 0.5) * 1.5, power = 30 + 62 * hash2(k, 2, 74), t = 0.15 + 0.85 * hash2(k, 3, 74), x = PEAK[0] + aim * power * t * 1.5, y = PEAK[1] - power * 2.1 * t * (1.25 - t)
    for (let j = 0; j < 2 + 3 * (1 - t); j++) for (let i = 0; i < 2; i++) p.put(x + i - aim * j * 0.6, y + j, flow[k % 3 + 3])
  }
}
