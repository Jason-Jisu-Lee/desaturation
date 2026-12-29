import { ease, type Loss } from './loss'

const WIDE = 0.85

export const sweep: Loss = {
  long: 0.46,
  draw(g, k, { x, y, s }, ink) {
    const from = y - WIDE * s + ease(k) * (1 + WIDE) * s, band = g.createLinearGradient(0, from, 0, from + WIDE * s)
    for (const [at, alpha] of [[0, 0], [0.2, 0.3], [0.4, 0.95], [0.6, 0.95], [0.8, 0.3], [1, 0]]) band.addColorStop(at, ink(alpha))
    g.fillStyle = band
    g.fillRect(x, y, s, s)
  },
}
