import type { Box } from '../../ui/board/view'
import { tile } from '../../ui/lap/blink'
import { greyOf, vivid, type Area } from './loss'

const LIFE = 0.7, RISE = 14, DARK = '#08090d', TINT = '#ff9bd2'

export type Tag = { i: number, at: number, text: string, color: number[], auto: boolean, u: number, v: number }

export function mark({ i, at, auto, u, v }: Tag, now: number, box: Box, still: boolean): Area & { size: number, wide: number } {
  const { cell } = box, [x, y, s] = tile(i, box), size = cell >= 150 ? 2 : cell >= 96 ? 1.5 : 1, own = size * 9, wide = size * 34, edge = size * 6, rise = still ? 0 : (now - at) / LIFE * RISE * size
  const left = auto ? x + edge + u * Math.max(0, s - 2 * edge - wide) : x + (s - wide) / 2, mid = auto ? y + s - edge - size * 10 - v * Math.max(0, s - 2 * edge - size * (22 + RISE)) : cell < 64 ? y - 8 : y + cell * 0.32
  return { x: left + wide - own, y: mid - rise - own / 2, s: own, size, wide }
}

export function drawTags(g: CanvasRenderingContext2D, tags: Tag[], now: number, box: Box, still: boolean) {
  for (const tag of tags) {
    const { x, y, s, size, wide } = mark(tag, now, box, still), line = size * 2, color = vivid(tag.color)
    g.globalAlpha = Math.min(1, (1 - (now - tag.at) / LIFE) * 2.5)
    Object.assign(g, { font: `${size * 56 / 3}px 'Jersey 10', monospace`, textBaseline: 'middle', textAlign: 'right', lineWidth: size * 4, strokeStyle: DARK, fillStyle: TINT })
    g.strokeText(tag.text, x - size * 4, y + s / 2, wide)
    g.fillText(tag.text, x - size * 4, y + s / 2, wide)
    g.fillStyle = DARK
    g.fillRect(x - line, y - line, s + line * 2, s + line * 2)
    g.fillStyle = `rgb(${color.join()})`
    g.fillRect(x, y, s, s)
    g.fillStyle = `rgb(${Array(3).fill(greyOf(color)).join()})`
    g.beginPath()
    g.moveTo(x + s, y)
    g.lineTo(x + s, y + s)
    g.lineTo(x, y + s)
    g.fill()
  }
  g.globalAlpha = 1
}

export const alive = (tags: Tag[], now: number) => tags.filter(t => now - t.at < LIFE)
