export const CUT = 0.16

const SLIDE = 0.24, LINE = 4

export const shade = (value: number, bits: number) => {
  const top = 2 ** bits - 1
  return bits === 1 ? 255 : Math.round(value / 255 * top) / top * 255
}

export type Strips = { x: number, y: number, w: number, h: number, gap: number, open: number, from: number }

const paint = (i: number, v: number) => `rgb(${[0, 1, 2].map(c => c === i ? Math.round(v) : 0).join()})`

export function drawShades(g: CanvasRenderingContext2D, color: number[], bits: number, age: number, pulse: number, s: Strips) {
  const cutting = age < CUT && bits > 1, shown = cutting ? bits - 1 : bits, count = 2 ** shown, wide = Math.round((s.from + (s.w - s.from) * s.open) / 2) * 2, left = Math.round(s.x + (s.w - wide) / 2), block = wide / count
  color.forEach((value, i) => {
    const y = Math.round(s.y + i * (s.h + s.gap) * s.open - (1 - s.open) * (s.h * 3)), at = (n: number) => shade(value, n) / 255 * (2 ** n - 1)
    g.fillStyle = '#2c2c36'
    g.fillRect(left - LINE, y - LINE, wide + LINE * 2, s.h + LINE * 2)
    for (let n = 0; n < count; n++) {
      const x = left + Math.round(n * block), end = left + Math.round((n + 1) * block), middle = Math.round((x + end) / 2 / 2) * 2
      g.fillStyle = paint(i, n / (count - 1) * 255)
      g.fillRect(x, y, end - x, s.h)
      if (cutting && block >= 16) {
        g.fillStyle = '#fff'
        g.fillRect(middle - 2, y - LINE * 2, 4, s.h + LINE * 4)
      } else if (!cutting && s.open === 1 && block >= 32 && bits < 8) {
        g.fillStyle = `rgb(255 255 255 / ${pulse * 100}%)`
        for (let k = 0; k < s.h; k += 8) g.fillRect(middle - 1, y + k + 2, 2, 4)
      }
    }
    if (s.open < 1) return
    const middle = (n: number) => left + (at(n) + 0.5) * wide / 2 ** n, move = cutting ? 0 : Math.min(1, Math.ceil((age - CUT) / SLIDE * 6) / 6), size = Math.max(12, wide / 2 ** shown)
    const x = Math.round((bits === 1 ? middle(1) : middle(bits - 1) + (middle(bits) - middle(bits - 1)) * move) - size / 2)
    g.strokeStyle = '#fff'
    g.lineWidth = LINE
    g.strokeRect(x - LINE / 2, y - LINE * 1.5, size + LINE, s.h + LINE * 3)
  })
}
