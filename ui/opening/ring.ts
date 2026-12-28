import { toRgb } from '../../core/rules/worth'

const HUES = 256, EMPTY = [30, 30, 40], THIRD = HUES / 3

export type Ring = { spread: number, tone: number, at: number, left: number, dim: number, hot: number, first: number[] }

export function ring() {
  const el = document.createElement('canvas'), g = el.getContext('2d')!
  let ink = g.createImageData(1, 1), cells: { at: number, hue: number }[] = []
  return {
    el,
    size(outer: number, thick: number, dot: number) {
      const n = Math.round(outer / dot) * 2
      el.width = el.height = n
      ink = g.createImageData(n, n)
      cells = []
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const a = x + 0.5 - n / 2, b = y + 0.5 - n / 2, d = Math.hypot(a, b) * dot
        if (d <= outer && d > outer - thick) cells.push({ at: (y * n + x) * 4, hue: Math.floor((Math.atan2(a, -b) / Math.PI / 2 + 1) % 1 * HUES) })
      }
    },
    draw({ spread, tone, at, left, dim, hot, first }: Ring) {
      const { data } = ink, colors = Array.from({ length: HUES }, (_, h) => {
        const near = Math.min(...[0, 1, 2, 3].map(k => Math.abs(h - k * THIRD))) / (THIRD / 2)
        if (near > spread) return null
        if (h === hot || Math.abs((h - at + HUES * 1.5) % HUES - HUES / 2) < 1) return [255, 255, 255]
        const full = toRgb([h, 100 + (first[1] - 100) * tone, 50 + (first[2] - 50) * tone])
        return h > left ? full.map((v, i) => v + (EMPTY[i] - v) * dim) : full
      })
      data.fill(0)
      for (const cell of cells) {
        const color = colors[cell.hue]
        if (!color) continue
        data.set(color, cell.at)
        data[cell.at + 3] = 255
      }
      g.putImageData(ink, 0, 0)
    },
  }
}
