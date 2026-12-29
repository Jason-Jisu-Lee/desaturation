import type { Stage } from '../../core/rules/stage'
import { face } from '../board/face'
import type { Box } from '../board/view'
import { tile } from './blink'

const LONG = 0.46, REST = 0.55, WIDE = 0.85, FAST = 15, BAND = [[0, 0], [0.2, 0.3], [0.4, 0.95], [0.6, 0.95], [0.8, 0.3], [1, 0]]

const greyOf = ([r, g, b]: number[]) => Math.round(Math.sqrt(0.2126 * r * r + 0.7152 * g * g + 0.0722 * b * b))

function shade(color: number[]) {
  const k = 0.38 * (1.25 - 0.75 * (0.299 * color[0] + 0.587 * color[1] + 0.114 * color[2]) / 255)
  return color.map((v, i) => v + ([13, 10, 31][i] - v) * k)
}

export function sweeps(stage: Stage) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), list = new Map<number, number>(), last = new Map<number, number>()
  let near = false
  return {
    any: () => list.size > 0,
    add(i: number, now: number) {
      if (!near || stage.levels.speed >= FAST || calm.matches || now - (last.get(i) ?? -1) < REST) return
      last.set(i, now)
      list.set(i, now)
    },
    draw(g: CanvasRenderingContext2D, now: number, box: Box, few: boolean) {
      near = few
      if (!few) list.clear()
      for (const [i, at] of list) {
        const k = (now - at) / LONG, [x, y, s] = tile(i, box)
        if (k >= 1) list.delete(i)
        if (k >= 1 || x + s < 0 || y + s < 0 || x > g.canvas.width || y > g.canvas.height) continue
        const color = face(stage, i), cast = box.cell >= 96 ? 3 : box.cell >= 64 ? 2 : 0
        const from = y - WIDE * s + k * k * (3 - 2 * k) * (1 + WIDE) * s
        for (const [tone, inset] of cast ? [[shade(color), 0], [color, cast]] as const : [[color, 0]] as const) {
          const grey = greyOf(tone), band = g.createLinearGradient(0, from, 0, from + WIDE * s)
          for (const [spot, alpha] of BAND) band.addColorStop(spot, `rgb(${grey} ${grey} ${grey} / ${alpha})`)
          g.fillStyle = band
          g.fillRect(x + inset, y + inset, s - inset, s - inset)
        }
      }
    },
  }
}
