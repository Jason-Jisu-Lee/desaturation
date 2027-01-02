export const GROW = 0.55, FIRST = 3, WAVES = 32, PARTS = 24, FIELD = 160

export type Part = { at: number, laps: number, hue: number, rate: number, gain: number }

export function spread(grow = GROW, first = FIRST) {
  const noise = new Uint8Array(65536).map(() => Math.random() * 256)
  let waves: [number, number, number][] = [], parts: Part[] = []
  const spot = (x: number, y: number) => noise[(y & 255) << 8 | x & 255] / 255
  const soft = (x: number, y: number) => {
    const u = x / FIELD - 0.5, v = y / FIELD - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    return (spot(i, j) * (1 - a) + spot(i + 1, j) * a) * (1 - b) + (spot(i, j + 1) * (1 - a) + spot(i + 1, j + 1) * a) * b
  }
  const uneven = (x: number, y: number) => 0.45 + 1.1 * (0.45 * soft(x + 0.5, y + 0.5) + 0.2 * spot(x >> 6, y >> 6) + 0.2 * spot(x >> 3, y >> 3) + 0.15 * spot(x, y))
  const born = (x: number, y: number) => {
    const bend = uneven(x, y)
    return waves.reduce((best, [wx, wy, at]) => Math.min(best, at + Math.log(1 + Math.hypot(x - wx, y - wy) * bend * grow / first) / grow), Infinity)
  }
  const clock = (t: number) => {
    const p = parts.findLast(p => t >= p.at) ?? parts[0]
    return p.laps + (t - p.at) * p.rate
  }
  const cost = (laps: number) => {
    const p = parts.findLast(p => laps >= p.laps) ?? parts[0]
    return p.hue + (laps - p.laps) * p.gain
  }
  return {
    noise,
    waves: () => waves,
    parts: () => parts,
    clock,
    born,
    clear(rate: number, gain: number) {
      waves = []
      parts = [{ at: 0, laps: 0, hue: 0, rate, gain }]
    },
    start(x: number, y: number, at: number) {
      if (waves.length === WAVES) return false
      waves.push([x, y, at])
      return true
    },
    change(at: number, rate: number, gain: number) {
      const laps = clock(at)
      parts.push({ at, laps, hue: cost(laps), rate, gain })
      if (parts.length <= PARTS) return
      const [a, , c] = parts, span = c.laps - a.laps
      parts.splice(0, 2, { ...a, rate: span / (c.at - a.at), gain: (c.hue - a.hue) / span })
    },
    renders(x: number, y: number, now: number) {
      const at = born(x, y)
      return at > now ? -1 : Math.floor(clock(now) - clock(at))
    },
    gone(x: number, y: number, now: number) {
      const at = born(x, y)
      if (at > now) return 0
      const from = clock(at)
      return Math.round(cost(from + Math.floor(clock(now) - from)) - cost(from))
    },
  }
}
