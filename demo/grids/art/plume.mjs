import { clamp, hash2, valueNoise } from './kit.mjs'

export function billow(p, x, y, r, tone, ramp, seed) {
  for (let j = -Math.ceil(r * 1.15); j <= r * 1.15; j++) for (let i = -Math.ceil(r * 1.15); i <= r * 1.15; i++) {
    const a = Math.atan2(j, i), d = Math.hypot(i, j), edge = r * (0.82 + 0.3 * valueNoise(Math.cos(a) * 2.1 + seed, Math.sin(a) * 2.1 + seed, 3))
    if (d > edge) continue
    const u = i / r, v = j / r, z = Math.sqrt(Math.max(0, 1 - (d / edge) ** 2)), lit = -u * 0.62 - v * 0.7 + z * 0.3
    const own = tone + lit * 1.9 + (valueNoise((x + i) * 0.11, (y + j) * 0.11, 7) - 0.5) * 1.1
    p.put(x + i, y + j, ramp[clamp(Math.round(own), 0, ramp.length - 1)])
  }
}

export function plume(p, ramp, from, to, seed) {
  const puffs = []
  for (let k = 0; k < 230; k++) {
    const t = (k + 0.5) / 230, wide = 16 + 150 * t ** 0.9, a = hash2(k, 1, seed) * Math.PI * 2, far = Math.sqrt(hash2(k, 2, seed))
    const cx = from[0] + (to[0] - from[0]) * t ** 1.7, cy = from[1] + (to[1] - from[1]) * t ** 0.85
    const x = cx + Math.cos(a) * far * wide, y = cy + Math.sin(a) * far * wide * 0.62, r = (9 + 40 * t ** 0.8) * (0.55 + 0.75 * hash2(k, 3, seed)) * (1.15 - far * 0.45)
    puffs.push([x, y, r, 2.3 - Math.cos(a) * far * 0.9 - Math.sin(a) * far * 0.8 + 1.5 * (1 - t) ** 5, k])
  }
  for (const [x, y, r, tone, k] of puffs.sort((a, b) => a[1] - b[1])) billow(p, Math.round(x), Math.round(y), r, tone, ramp, k * 1.7)
}
