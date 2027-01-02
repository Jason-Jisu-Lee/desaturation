import { clamp, hash2, valueNoise } from './kit.mjs'

export function pine(x, base, h, seed, sun, paint) {
  const tier = Math.max(2.4, h / 11), wide = h * (0.17 + 0.07 * hash2(seed, 1, 2)), side = Math.sign(sun - x) || 1, stem = Math.max(0.5, h * 0.012)
  for (let j = 0; j <= h; j++) for (let i = -Math.ceil(wide * 1.3); i <= wide * 1.3; i++) {
    const hand = i < 0 ? 1 : 2, droop = j - Math.abs(i) * 0.42 + (h > 60 ? 2.4 * (valueNoise(i * 0.35, seed + hand, 7) - 0.5) : 0), at = droop / tier + hash2(seed, hand, 3) * 0.6, k = Math.floor(at), f = at - k
    const reach = wide * clamp(droop / h, 0, 1) ** 0.82 * (0.42 + 0.68 * f) * (0.72 + 0.5 * hash2(k, seed + hand, 4)) + 0.3 + (h > 60 ? 2.2 * (hash2(i, j, seed) - 0.5) : 0)
    const branch = Math.abs(i) <= reach && j < h * 0.97
    if (!branch && !(Math.abs(i) <= stem && j > 1)) continue
    const out = i * side / Math.max(1, reach), tone = !branch ? 0 : out > 0.62 && f > 0.25 ? 3 : out > 0.12 ? 2 : out > -0.5 ? 1 : 0
    paint(x + i, base - h + j, clamp(tone - (f < 0.22 ? 1 : 0), 0, 3))
  }
}

export function fir(x, base, h, seed, sun, paint) {
  const tiers = Math.round(h / 11), wide = h * 0.2, toward = Math.sign(sun - x) || 1
  for (let j = 5; j < h; j++) for (let i = -Math.round(j * 0.011); i <= Math.round(j * 0.011); i++) paint(x + i, base - h + j, 0)
  for (let k = tiers; k >= 0; k--) {
    const t = (k + 0.5) / tiers, y = base - h + 9 + t * (h - 9)
    ;[-1, 1, -0.62, 0.58, -0.25, 0.2].forEach((way, n) => {
      const sign = Math.sign(way), long = (3 + wide * t ** 0.8) * Math.abs(way) * (0.72 + 0.42 * hash2(k, n, seed)), fall = 0.34 + 0.16 * hash2(k, n, seed + 1), y0 = y + (hash2(k, n, seed + 2) - 0.5) * 7 + (1 - Math.abs(way)) * 5
      for (let s = 0; s <= long; s++) {
        const u = s / long, top = Math.round(y0 + long * fall * (u * 1.35 - 0.62 * u * u)), hang = (3 + long * 0.2) * (1 - u) ** 0.55 * (0.45 + 0.95 * hash2(s, k * 7 + n, seed + 3)) + 1
        const lit = sign === toward && Math.abs(way) > 0.5
        for (let q = 0; q < hang; q++) {
          const glow = lit && u > 0.3 && q < 1 && hash2(s >> 1, k * 5 + n, seed + 4) > 0.3 || lit && u > 0.86 && q < 2
          paint(Math.round(x + sign * (s + q * 0.34)), top + q, glow ? 3 : q < 1 + hang * 0.28 ? lit ? 2 : hash2(s >> 1, k, seed + 5) > 0.45 ? 2 : 1 : q < hang * 0.6 ? 1 : 0)
        }
      }
    })
  }
}

export function forest(p, { top, bottom, from, to, gap, sun, seed, tone, skip = () => false }) {
  let first = Infinity
  for (let x = 0; x < p.w; x++) {
    const y0 = Math.round(top(x))
    first = Math.min(first, y0)
    for (let y = y0; y < bottom; y++) if (!skip(x, y)) tone(x, y, 1)
  }
  for (let y = first, row = 0; y < bottom + to; row++) {
    const t = clamp((y - first) / (bottom - first)), size = from + (to - from) * t, step = size * gap
    for (let x = -size + hash2(row, seed, 1) * step; x < p.w + size; x += step * (0.6 + 0.8 * hash2(row, Math.round(x), seed))) {
      const px = Math.round(x), by = Math.round(y + (hash2(px, row, seed + 1) - 0.5) * size * 0.5)
      if (by < top(clamp(px, 0, p.w - 1)) || skip(px, by) || size > 16 && valueNoise(px * 0.03, by * 0.05, seed + 4) < 0.24) continue
      pine(px, by, Math.round(size * (0.65 + 0.7 * hash2(px, row, seed + 2))), px * 7 + row * 131 + seed, sun, tone)
    }
    y += Math.max(1.5, size * 0.42)
  }
}
