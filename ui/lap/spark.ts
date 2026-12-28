const OUT = 0.3, FREE = 7, MOST = 16, FULL = 500

export const LAND = 0.78

export const even = (v: number) => Math.round(v / 2) * 2
export const ease = (t: number) => 1 - (1 - t) ** 3
const span = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)))
const mix = (rgb: number[], to: number, k: number) => `rgb(${rgb.map(v => Math.round(v + (to - v) * k)).join()})`

export const boxes = (hue: number) => hue <= FREE ? hue : Math.min(MOST, Math.round(FREE + (MOST - FREE) * Math.log(hue / FREE) / Math.log(FULL / FREE)))

export type Spark = ReturnType<typeof spark>

export function spark(i: number, hue: number, at: number, face: number[], cell: number) {
  const many = boxes(hue), big = cell >= 150, base = Math.max(...face) < 110 ? face.map(v => v + (255 - v) * 0.4) : face
  const shades = [mix(base, 255, 0), mix(base, 255, 0.35), mix(base, 255, 0.7), mix(base, 0, 0.25)]
  return {
    i, hue, at, big,
    lane: 0,
    read: false,
    size: big ? 10 : 6,
    bend: 40 + Math.random() * 60,
    bits: Array.from({ length: many }, (_, k) => {
      const a = -Math.PI * (0.08 + 0.84 * (k + Math.random()) / many), v = (28 + Math.random() * 46) * (big ? 1.7 : 1)
      return { x: Math.cos(a) * v, y: Math.sin(a) * v, color: shades[k % 4] }
    }),
  }
}

export function drawSpark(g: CanvasRenderingContext2D, p: Spark, age: number, px: number, py: number, goal: number[], edge: string) {
  const out = ease(span(age, 0, OUT)), k = span(age, OUT, LAND), e = k * k, apart = out * (1 - ease(Math.min(1, k * 1.8)))
  const dx = goal[0] - px, dy = goal[1] - py, L = Math.hypot(dx, dy) || 1, b = Math.sin(e * Math.PI) * p.bend
  const x = px + dx * e - dy / L * b, y = py + dy * e + dx / L * b, n = k > 0.85 ? 4 : p.size
  for (const bit of k > 0 && apart < 0.04 ? p.bits.slice(0, 1) : p.bits) {
    const u = even(x + bit.x * apart - n / 2), v = even(y + bit.y * apart - n / 2)
    g.fillStyle = edge
    g.fillRect(u - 2, v - 2, n + 4, n + 4)
    g.fillStyle = bit.color
    g.fillRect(u, v, n, n)
  }
}
