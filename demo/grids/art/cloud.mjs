import { hash2, valueNoise } from './kit.mjs'

export function cloud(p, ink, cx, cy, long, high, seed) {
  const puffs = Array.from({ length: Math.round(long / 9) }, (_, k) => {
    const u = (k + 0.5) / Math.round(long / 9) * 2 - 1
    return [cx + u * long / 2, (1 - u * u) ** 0.7 * high * (0.55 + 0.7 * hash2(k, seed, 1)), 8 + 9 * hash2(k, seed, 2)]
  })
  for (let x = Math.floor(cx - long * 0.62); x < cx + long * 0.62; x++) {
    let top = 0
    for (const [px, h, r] of puffs) if (Math.abs(x - px) < r) top = Math.max(top, h * Math.sqrt(1 - ((x - px) / r) ** 2))
    const u = (x - cx) / (long * 0.62), low = Math.round(3 * (1 - u * u) * valueNoise(x * 0.07, seed, 5))
    if (top < 1 && valueNoise(x * 0.05, seed, 6) < 0.4) continue
    for (let y = Math.round(-top); y <= low; y++) {
      const k = -y / Math.max(6, high), edge = top + y
      const tone = k + (valueNoise(x * 0.09, (cy + y) * 0.13, seed) - 0.5) * 0.75 - u * 0.24 + (edge < 2.5 ? 0.35 : 0)
      p.put(x, cy + y, ink[tone > 0.62 ? 3 : tone > 0.3 ? 2 : tone > 0.04 ? 1 : 0])
    }
  }
}
