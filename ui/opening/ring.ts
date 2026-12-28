import { toRgb } from '../../core/rules/worth'

const HUES = 256, EMPTY = [30, 30, 40], WELL = [18, 18, 26], THIRD = HUES / 3

export type Ring = { spread: number, tone: number, at: number, left: number, hot: number, close: number, first: number[] }

export function ring() {
  const el = document.createElement('canvas'), g = el.getContext('2d')!
  let ink = g.createImageData(1, 1), cells: { at: number, a: number, b: number, hue: number }[] = [], wide = 0, thick = 0
  return {
    el,
    size(outer: number, band: number, dot: number) {
      const n = Math.round(outer / dot) * 2
      wide = outer
      thick = band
      el.width = el.height = n
      ink = g.createImageData(n, n)
      cells = Array.from({ length: n * n }, (_, i) => {
        const x = i % n + 0.5 - n / 2, y = Math.floor(i / n) + 0.5 - n / 2
        return { at: i * 4, a: Math.abs(x) * dot, b: Math.abs(y) * dot, hue: Math.floor((Math.atan2(x, -y) / Math.PI / 2 + 1) % 1 * HUES) }
      })
    },
    draw({ spread, tone, at, left, hot, close, first }: Ring) {
      const { data } = ink, outer = wide + (128 - wide) * close, inner = outer - (thick + (12 - thick) * close), cool = Math.max(0, close * 2 - 1)
      const colors = Array.from({ length: HUES }, (_, h) => {
        const near = Math.min(...[0, 1, 2, 3].map(k => Math.abs(h - k * THIRD))) / (THIRD / 2)
        if (near > spread) return null
        if (!close && (h === hot || Math.abs((h - at + HUES * 1.5) % HUES - HUES / 2) < 1)) return [255, 255, 255]
        const full = h > left ? EMPTY : toRgb([h, 100 + (first[1] - 100) * tone, 50 + (first[2] - 50) * tone])
        return full.map((v, i) => v + (WELL[i] - v) * cool)
      })
      data.fill(0)
      for (const { at: spot, a, b, hue } of cells) {
        const color = colors[hue], d = Math.hypot(a, b) * (1 - close) + Math.max(a, b) * close
        if (!color || d > outer || d <= inner) continue
        data.set(color, spot)
        data[spot + 3] = 255
      }
      g.putImageData(ink, 0, 0)
    },
  }
}
