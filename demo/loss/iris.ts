import { ease, type Loss } from './loss'

const SOFT = 0.16

export const iris: Loss = {
  long: 0.48,
  draw(g, k, { x, y, s }, ink) {
    const open = 1 - (1 - Math.min(1, k / 0.55)) ** 2, alpha = 0.9 * (1 - ease(Math.max(0, (k - 0.25) / 0.75))), r = Math.max(1, open * s * 0.85)
    const eye = g.createRadialGradient(x + s / 2, y + s / 2, Math.max(0, r - s * SOFT), x + s / 2, y + s / 2, r)
    eye.addColorStop(0, ink(alpha))
    eye.addColorStop(1, ink(0))
    g.fillStyle = eye
    g.fillRect(x, y, s, s)
  },
}
