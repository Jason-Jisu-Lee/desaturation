import { ease, type Loss } from './loss'

export const frame: Loss = {
  long: 0.42,
  tag: true,
  draw(g, k, { x, y, s }, ink, _, goal) {
    const u = ease(k), side = s + (goal.s - s) * u, thick = Math.max(2, s * 0.09 * (1 - u) + goal.s * 0.2 * u), left = x + (goal.x - x) * u, top = y + (goal.y - y) * u
    g.strokeStyle = ink(Math.min(1, k * 8) * (1 - Math.max(0, k - 0.8) * 5))
    g.lineWidth = thick
    g.strokeRect(left + thick / 2, top + thick / 2, Math.max(0, side - thick), Math.max(0, side - thick))
  },
}
