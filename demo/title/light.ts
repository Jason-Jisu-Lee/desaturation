import { cells, N } from './cells'
import { mix, part } from './color'
import type { Design } from './show'

const WHITE = [255, 255, 255], SOFT = 0.03, TAIL = 0.34

const around = Array.from({ length: N * N }, (_, i) => {
  const x = i % N + 0.5 - N / 2, y = Math.floor(i / N) + 0.5 - N / 2, far = Math.max(Math.abs(x), Math.abs(y)), u = x / far, v = y / far
  return { rim: far > N / 2 - 1, at: v === -1 ? (u + 8) % 8 / 8 : u === 1 ? (v + 2) / 8 : v === 1 ? (4 - u) / 8 : (6 - v) / 8 }
})

export const light: Design = {
  make: land => {
    const laps = Math.round(land * 1.25) + 1
    return (g, p, tone, unit) => {
      const at = laps * (p * 1.5 - p * p / 2), lap = Math.min(laps - 1, Math.floor(at)), head = at - lap, was = tone(lap / laps), next = tone((lap + 1) / laps), glow = part(1 - p, 0, 0.12)
      cells(g, 72 * unit, i => {
        const { rim, at: spot } = around[i], face = mix(was, next, part(head - spot, 0, SOFT)), behind = (head - spot + 1) % 1
        return rim && behind < TAIL && at > spot ? mix(face, WHITE, (1 - behind / TAIL) ** 1.5 * glow) : face
      })
    }
  },
}
