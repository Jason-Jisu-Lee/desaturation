import type { Look } from '../../data/colors'
import type { Stage } from '../../core/rules/stage'
import { short } from '../../core/rules/short'
import type { Box } from '../board/view'
import { face } from '../board/face'
import { blinks, tile } from './blink'
import { numbers } from './number'
import { LAND, drawSpark, spark, type Spark } from './spark'
import { drawGather } from './gather'

const LANES = [0, -1, 1, -2, 2]

export function laps(look: Look, stage: Stage, few: () => boolean) {
  const el = Object.assign(document.createElement('canvas'), { className: 'laps' }), g = el.getContext('2d')!, number = numbers(look)
  const flash = blinks(stage.w, stage.h)
  let sparks: Spark[] = [], quiet: { at: number, hue: number }[] = [], blank = true, field = [0, 0, 0, 0], goal = [0, 0]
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
    blink: (i: number, at: number, force = 1) => flash.add(i, at, force),
    size(w: number, h: number, room: number[], to: number[]) {
      el.width = w
      el.height = h
      field = room
      goal = to
    },
    add(i: number, hue: number, at: number, box: Box) {
      const { x, y, w, cell } = box, [left, top, wide, high] = field, across = w / cell, px = x + (i % across + 0.5) * cell, py = y + (Math.floor(i / across) + 0.5) * cell
      const out = px < left || py < top || px > left + wide || py > top + high
      if (out || !few()) {
        const same = quiet.at(-1)
        if (same?.at === at) same.hue += hue
        else quiet.push({ at, hue })
        return
      }
      const p = spark(i, hue, at, face(stage, i), cell), last = (lane: number) => sparks.findLast(q => q.i === i && q.lane === lane)
      const room = (short(hue).length + 1) * (p.big ? 24 : 16) + 8
      p.lane = LANES.filter(lane => !lane || (Math.abs(lane) * 2 + 1) * room < cell).reduce((best, lane) => (last(lane)?.at ?? 0) < (last(best)?.at ?? 0) ? lane : best)
      const old = last(p.lane)
      if (old) old.read = true
      sparks.push(p)
    },
    draw(now: number, box: Box, hover: number) {
      const { x, y, w, cell } = box, paid = flying(), across = w / cell, shows = few()
      sparks = sparks.filter(p => now - p.at < LAND)
      quiet = quiet.filter(p => now - p.at < LAND)
      const busy = shows && sparks.length > 0 || flash.any() || hover >= 0
      if (busy || !blank) g.clearRect(0, 0, el.width, el.height)
      const spot = (p: Spark) => [x + (p.i % across + 0.5) * cell, y + Math.floor(p.i / across) * cell] as const
      inside()
      if (hover >= 0) {
        g.fillStyle = 'rgb(255 255 255 / 8%)'
        g.fillRect(...tile(hover, box))
      }
      blank = !drawGather(g, stage, box) && !busy
      flash.draw(g, now, box)
      g.restore()
      if (!shows) return paid - flying()
      for (const p of sparks) drawSpark(g, p, now - p.at, ...spot(p), goal, look.bg)
      if (box.y < field[1]) inside()
      else g.save()
      for (const p of sparks) if (!p.read) number(g, p, now - p.at, ...spot(p), cell)
      g.restore()
      return paid - flying()
    },
  }
}
