export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16)

const GLOW = 0.42, TONES = 7, RING = [1, 0.8, 1.9]

export type Light = { x: number, y: number, level: number, lit: boolean, pop: number, near: boolean }

export type Shape = { r: number, square: number, glow: number }

export function lights() {
  const el = document.createElement('canvas'), g = el.getContext('2d')!
  let ink = g.createImageData(1, 1), core = new Uint8Array(1)
  return {
    el,
    size(w: number, h: number) {
      el.width = w
      el.height = h
      ink = g.createImageData(w, h)
      core = new Uint8Array(w * h)
    },
    draw(list: Light[], { r, square, glow }: Shape, pulse: number) {
      const { width, height } = el, { data } = ink
      data.fill(0)
      core.fill(0)
      for (const inner of [true, false]) list.forEach((light, i) => {
        const size = r * (light.pop < 0.04 ? 0.4 : light.pop < 0.08 ? 0.75 : light.pop < 0.14 ? 1.1 : 1), white = light.pop < 0.07, far = Math.ceil(size + glow + 1)
        const left = Math.max(0, Math.floor(light.x - far)), right = Math.min(width, Math.ceil(light.x + far)), top = Math.max(0, Math.floor(light.y - far)), bottom = Math.min(height, Math.ceil(light.y + far))
        for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
          const a = Math.abs(x + 0.5 - light.x), b = Math.abs(y + 0.5 - light.y), d = Math.hypot(a, b) * (1 - square) + Math.max(a, b) * square, at = (y * width + x) * 4
          let v = 0
          if (light.lit && d <= size) v = inner ? core[at / 4] = 1 : 0
          else if (inner) continue
          else if (!light.lit) v = d <= r && d > r - 1 ? Math.min(1, (light.near ? 0.75 : pulse) * RING[i]) : 0
          else if (d < size + glow && !core[at / 4]) v = Math.max(0, Math.floor((1 - (d - size) / glow) ** 2 * GLOW * TONES - 0.1 + BAYER[y % 4 * 4 + x % 4])) / TONES
          if (!v) continue
          data[at + i] = Math.max(data[at + i], v * light.level)
          data[at + 3] = 255
          if (white && light.lit && d <= size) data.fill(255, at, at + 3)
        }
      })
      g.putImageData(ink, 0, 0)
    },
  }
}
