import type { Box } from '../board/board'
import { lane } from '../board/socket'
import { ease, even } from './spark'

export const WAKE = 0.45

export const wake = { kind: 1, again() {} }

const COLORS = ['#ffffff', '#ff5c85', '#ff9933', '#ffe45c', '#5cff8a', '#5cd6ff', '#5c85ff', '#c25cff']

export type Wake = { at: number, heads: number[] }

function headAt(turn: number, x: number, y: number, cell: number) {
  const m = lane(cell) / 2, n = cell - m * 2, d = ((turn + 0.125) % 1) * 4, side = Math.floor(d), k = (d - side) * n
  return [[x + m + k, y + m], [x + cell - m, y + m + k], [x + cell - m - k, y + cell - m], [x + m, y + cell - m - k]][side]
}

export function drawWake(g: CanvasRenderingContext2D, i: number, { at, heads }: Wake, now: number, box: Box) {
  const across = box.w / box.cell, cell = box.cell, x = box.x + i % across * cell, y = box.y + Math.floor(i / across) * cell, k = (now - at) / WAKE
  if (wake.kind === 2) {
    const m = lane(cell), n = cell - m * 2, [far, dim] = [[0.6, 0.2], [1, 0.34], [1, 0.34], [0.6, 0.2], [0.3, 0.08]][Math.floor(k * 5)], d = far * cell / 16
    g.fillStyle = '#05060c'
    g.globalAlpha = dim
    g.fillRect(x + m, y + m, n, n)
    g.globalAlpha = 0.75
    g.fillRect(x + m, y + m, n, even(d))
    g.fillRect(x + m, y + m + even(d), even(d), n - even(d))
    g.globalAlpha = 1
  }
  if (wake.kind === 3) for (const turn of heads) {
    const [hx, hy] = headAt(turn, x, y, cell), size = cell >= 150 ? 10 : 6
    COLORS.forEach((color, c) => {
      const u = Math.min(1, Math.max(0, k * 1.5 - c * 0.06)), a = c * 2.4 + 0.6, far = (1 - u * u) * cell * 0.45
      if (u === 1) return
      g.globalAlpha = ease(Math.min(1, u * 3))
      g.fillStyle = color
      g.fillRect(even(hx + Math.cos(a) * far - size / 2), even(hy + Math.sin(a) * far - size / 2), size, size)
    })
    g.globalAlpha = 1
  }
}
