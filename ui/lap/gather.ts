import { gathering } from '../../core/rules/run'
import { GATHER, stats, type Stage } from '../../core/rules/stage'
import type { Box } from '../board/view'
import { face } from '../board/face'
import { lane } from '../board/socket'
import { TINY } from './blink'

const BITS = 12

const even = (v: number) => Math.round(v / 2) * 2

function tones(face: number[]) {
  const top = Math.max(...face, 1), own = face.map(v => Math.round(v * 255 / top)), grey = Math.round(own.reduce((a, b) => a + b) / 3)
  return ['#fff', `rgb(${own.join()})`, `rgb(${grey},${grey},${grey})`]
}

function headAt(turn: number, x: number, y: number, cell: number) {
  const m = lane(cell) / 2, n = cell - m * 2, d = (turn + 0.125) % 1 * 4, side = Math.floor(d), k = (d - side) * n
  return [[x + m + k, y + m], [x + cell - m, y + m + k], [x + cell - m - k, y + cell - m], [x + m, y + cell - m - k]][side]
}

export function drawGather(g: CanvasRenderingContext2D, s: Stage, { x, y, cell }: Box) {
  let any = false
  if (cell < TINY || !stats(s).beam) return any
  for (let i = 0; i < s.worth.length; i++) {
    if (!gathering(s, i)) continue
    any = true
    const k = s.warm[i] / GATHER, size = cell >= 150 ? 12 : cell >= 40 ? 6 : 4, colors = tones(face(s, i))
    const px = x + i % s.w * cell, py = y + Math.floor(i / s.w) * cell, [hx, hy] = headAt(s.laps[i] % 1, px, py, cell), glow = even(k ** 3 * lane(cell) * 2.5)
    const from = s.from[i], ox = from < 0 ? hx : x + (from % s.w + 0.5) * cell, oy = from < 0 ? hy : y + (Math.floor(from / s.w) + 0.5) * cell
    for (let c = 0; c < BITS; c++) {
      const u = Math.min(1, Math.max(0, k * 1.6 - c * 0.05)), a = c * 2.4 + 0.6 + u * 1.2, back = 1 - u ** 3, far = back * cell * (from < 0 ? 0.5 + c % 3 * 0.12 : 0.1 + c % 3 * 0.08)
      if (u === 0 || u === 1) continue
      g.globalAlpha = Math.min(1, u * 4)
      g.fillStyle = colors[c % 3]
      g.fillRect(even(hx + (ox - hx) * back + Math.cos(a) * far - size / 2), even(hy + (oy - hy) * back + Math.sin(a) * far - size / 2), size, size)
    }
    g.globalAlpha = 1
    g.fillStyle = '#fff'
    g.fillRect(even(hx - glow / 2), even(hy - glow / 2), glow, glow)
  }
  return any
}
