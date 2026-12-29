import { cells, N } from './cells'
import type { Design } from './show'

const LATE = 0.34, GRAIN = 0.16

const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

export const blocks: Design = {
  make: (land, k) => {
    const wait = Math.min(LATE, 0.8 / land), x = noise(k + 1) * N, y = noise(k + 40) * N, far = Math.hypot(Math.max(x, N - x), Math.max(y, N - y))
    const late = Array.from({ length: N * N }, (_, i) => (Math.hypot(i % N + 0.5 - x, Math.floor(i / N) + 0.5 - y) / far * (1 - GRAIN) + noise(i + k * 999) * GRAIN) * wait)
    return (g, p, tone, unit) => cells(g, 72 * unit, i => {
      const own = Math.min(1, (p - late[i]) / (1 - wait))
      return tone(1 - (1 - own) ** 1.6)
    })
  },
}
