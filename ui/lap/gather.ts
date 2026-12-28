import { GATHER, gathering, stats, type Stage } from '../../core/rules/stage'
import type { Look } from '../../data/colors'
import type { Box } from '../board/board'
import { face } from '../board/face'
import { lane } from '../board/socket'
import { tones } from '../look/beam'
import { even } from './spark'

const BITS = 12

function headAt(turn: number, x: number, y: number, cell: number) {
  const m = lane(cell) / 2, n = cell - m * 2, d = (turn + 0.125) % 1 * 4, side = Math.floor(d), k = (d - side) * n
  return [[x + m + k, y + m], [x + cell - m, y + m + k], [x + cell - m - k, y + cell - m], [x + m, y + cell - m - k]][side]
}

export function drawGather(g: CanvasRenderingContext2D, look: Look, s: Stage, { x, y, cell }: Box) {
  const { beams, rate } = stats(s)
  let any = false
  for (let i = 0; i < s.worth.length; i++) {
    if (!gathering(s, i)) continue
    any = true
    const k = s.warm[i] / GATHER, size = cell >= 150 ? 12 : cell >= 40 ? 6 : 4, colors = tones(look, face(s, i, rate))
    for (let b = 0; b < beams; b++) {
      const [hx, hy] = headAt((s.laps[i] + b / beams) % 1, x + i % s.w * cell, y + Math.floor(i / s.w) * cell, cell), glow = even(k ** 3 * lane(cell) * 2.5)
      for (let c = 0; c < BITS; c++) {
        const u = Math.min(1, Math.max(0, k * 1.6 - c * 0.05)), a = c * 2.4 + 0.6 + u * 1.2, far = (1 - u ** 3) * cell * (0.5 + c % 3 * 0.12)
        if (u === 0 || u === 1) continue
        g.globalAlpha = Math.min(1, u * 4)
        g.fillStyle = colors[c % 3]
        g.fillRect(even(hx + Math.cos(a) * far - size / 2), even(hy + Math.sin(a) * far - size / 2), size, size)
      }
      g.globalAlpha = 1
      g.fillStyle = '#fff'
      g.fillRect(even(hx - glow / 2), even(hy - glow / 2), glow, glow)
    }
  }
  return any
}
