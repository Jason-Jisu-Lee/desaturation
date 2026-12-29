import type { Loss } from './loss'

const LAST = 0.5, SHARE = 0.4

const order = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453
  return v - Math.floor(v)
}

export const mosaic: Loss = {
  long: 0.48,
  draw(g, k, { x, y, s }, ink, seed) {
    const n = s >= 90 ? 8 : s >= 40 ? 6 : 4, at = (v: number) => Math.round(v * s / n)
    for (let i = 0; i < n * n; i++) {
      const turn = order(i + 1 + seed * 997) / SHARE, own = (k - turn * LAST) / (1 - LAST), u = i % n, v = Math.floor(i / n)
      if (turn > 1 || own <= 0 || own >= 1) continue
      g.fillStyle = ink(Math.sin(own * Math.PI) ** 2 * 0.95)
      g.fillRect(x + at(u), y + at(v), at(u + 1) - at(u), at(v + 1) - at(v))
    }
  },
}
