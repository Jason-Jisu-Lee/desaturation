import type { Look } from '../../data/colors'
import type { Stage } from '../../core/rules/stage'
import type { Box } from '../board/view'
import { face } from '../board/face'
import { lane } from '../board/socket'
import { numbers } from './number'
import { LAND, drawSpark, spark, type Spark } from './spark'
import { drawGather } from './gather'

const BLINK = 0.1, GOAL = [64, 86], LANES = [0, -1, 1, -2, 2], MOST = 90

export function laps(look: Look, stage: Stage) {
  const el = Object.assign(document.createElement('canvas'), { className: 'laps' }), g = el.getContext('2d')!, number = numbers(look)
  const blinks = new Map<number, { at: number, color: string, force: number }>()
  let sparks: Spark[] = [], quiet: { at: number, hue: number }[] = [], blank = true, field = [0, 0, 0, 0]
  const inside = () => {
    g.save()
    g.beginPath()
    g.rect(field[0], field[1], field[2], field[3])
    g.clip()
  }
  const flying = () => [...sparks, ...quiet].reduce((sum, p) => sum + p.hue, 0)
  return {
    el,
    flying,
    blink: (i: number, at: number, color = '#fff', force = 1) => blinks.set(i, { at, color, force }),
    size(w: number, h: number, room: number[]) {
      el.width = w
      el.height = h
      field = room
    },
    add(i: number, hue: number, at: number, lap: number, { x, y, w, h, cell }: Box) {
      const [left, top, wide, high] = field, across = w / cell, px = x + (i % across + 0.5) * cell, py = y + (Math.floor(i / across) + 0.5) * cell
      const seen = stage.worth.length * Math.min(1, wide / w) * Math.min(1, high / h), out = px < left || py < top || px > left + wide || py > top + high
      if (out || Math.random() * seen * LAND > MOST * lap) {
        const same = quiet.at(-1)
        if (same?.at === at) same.hue += hue
        else quiet.push({ at, hue })
        return
      }
      const p = spark(i, hue, at, face(stage, i), cell), last = (lane: number) => sparks.findLast(q => q.i === i && q.lane === lane)
      if (p.big) {
        p.lane = LANES.reduce((best, lane) => (last(lane)?.at ?? 0) < (last(best)?.at ?? 0) ? lane : best)
        const old = last(p.lane)
        if (old) old.read = true
      }
      sparks.push(p)
    },
    draw(now: number, box: Box, hover: number) {
      const { x, y, w, cell } = box, paid = flying(), m = cell < 12 ? 0 : lane(cell), across = w / cell
      sparks = sparks.filter(p => now - p.at < LAND)
      quiet = quiet.filter(p => now - p.at < LAND)
      for (const [i, b] of blinks) if (now - b.at >= BLINK) blinks.delete(i)
      const busy = sparks.length > 0 || blinks.size > 0 || hover >= 0
      if (busy || !blank) g.clearRect(0, 0, el.width, el.height)
      const cover = (i: number, color: string, alpha: number) => {
        g.globalAlpha = alpha
        g.fillStyle = color
        g.fillRect(x + i % across * cell + m, y + Math.floor(i / across) * cell + m, cell - m * 2, cell - m * 2)
        g.globalAlpha = 1
      }
      const spot = (p: Spark) => [x + (p.i % across + 0.5) * cell, y + Math.floor(p.i / across) * cell] as const
      inside()
      if (hover >= 0) cover(hover, '#fff', 0.08)
      blank = !drawGather(g, stage, box) && !busy
      for (const [i, b] of blinks) cover(i, b.color, (now - b.at < BLINK / 2 ? 0.4 : 0.18) * b.force)
      g.restore()
      for (const p of sparks) drawSpark(g, p, now - p.at, ...spot(p), GOAL, look.bg)
      if (box.y < field[1]) inside()
      else g.save()
      for (const p of sparks) if (!p.read) number(g, p, now - p.at, ...spot(p))
      g.restore()
      return paid - flying()
    },
  }
}
