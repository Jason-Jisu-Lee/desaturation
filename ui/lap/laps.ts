import type { Look } from '../../data/colors'
import type { Box } from '../board/board'
import { lane } from '../board/socket'
import { numbers } from './number'
import { LAND, drawSpark, spark, type Spark } from './spark'
import { WAKE, drawWake, type Wake } from './wake'

const BLINK = 0.1, GOAL = [64, 86], LANES = [0, -1, 1, -2, 2]

export function laps(look: Look) {
  const el = Object.assign(document.createElement('canvas'), { className: 'laps' }), g = el.getContext('2d')!, number = numbers(look)
  const blinks = new Map<number, { at: number, color: string, force: number }>(), wakes = new Map<number, Wake>()
  let sparks: Spark[] = [], blank = true
  const flying = () => sparks.reduce((sum, p) => sum + p.hue, 0)
  return {
    el,
    flying,
    blink: (i: number, at: number, color = '#fff', force = 1) => blinks.set(i, { at, color, force }),
    wake: (i: number, at: number, heads: number[]) => wakes.set(i, { at, heads }),
    add(i: number, hue: number, at: number, face: number[], cell: number) {
      const p = spark(i, hue, at, face, cell), last = (lane: number) => sparks.findLast(q => q.i === i && q.lane === lane)?.at ?? 0
      if (p.big) p.lane = LANES.reduce((best, lane) => last(lane) < last(best) ? lane : best)
      sparks.push(p)
    },
    draw(now: number, box: Box, hover: number) {
      const { x, y, w, cell } = box, paid = flying(), m = cell < 12 ? 0 : lane(cell) + 1, across = w / cell
      sparks = sparks.filter(p => now - p.at < LAND)
      for (const [i, b] of blinks) if (now - b.at >= BLINK) blinks.delete(i)
      for (const [i, v] of wakes) if (now - v.at >= WAKE) wakes.delete(i)
      const busy = sparks.length > 0 || blinks.size > 0 || wakes.size > 0 || hover >= 0
      if (busy || !blank) g.clearRect(0, 0, el.width, el.height)
      blank = !busy
      const cover = (i: number, color: string, alpha: number) => {
        g.globalAlpha = alpha
        g.fillStyle = color
        g.fillRect(x + i % across * cell + m, y + Math.floor(i / across) * cell + m, cell - m * 2, cell - m * 2)
        g.globalAlpha = 1
      }
      const spot = (p: Spark) => [x + (p.i % across + 0.5) * cell, y + Math.floor(p.i / across) * cell] as const
      if (hover >= 0) cover(hover, '#fff', 0.08)
      for (const [i, v] of wakes) drawWake(g, i, v, now, box)
      for (const [i, b] of blinks) cover(i, b.color, (now - b.at < BLINK / 2 ? 0.4 : 0.18) * b.force)
      for (const p of sparks) drawSpark(g, p, now - p.at, ...spot(p), GOAL, look.bg)
      for (const p of sparks) number(g, p, now - p.at, ...spot(p))
      return paid - flying()
    },
  }
}
