import type { Look } from '../../data/colors'
import type { Stage } from '../../core/rules/stage'
import type { Box } from '../board/view'
import { face } from '../board/face'
import { blinks, tile } from './blink'
import { numbers } from './number'
import { LAND, drawSpark, spark, type Spark } from './spark'
import { drawGather } from './gather'

const GOAL = [64, 86], LANES = [0, -1, 1, -2, 2], MOST = 90, CROWD = 36

export function laps(look: Look, stage: Stage) {
  const el = Object.assign(document.createElement('canvas'), { className: 'laps' }), g = el.getContext('2d')!, number = numbers(look)
  const flash = blinks(stage.w, stage.h)
  let sparks: Spark[] = [], quiet: { at: number, hue: number }[] = [], blank = true, field = [0, 0, 0, 0]
  const inside = () => {
    g.save()
    g.beginPath()
    g.rect(field[0], field[1], field[2], field[3])
    g.clip()
  }
  const seen = ({ w, h }: Box) => stage.worth.length * Math.min(1, field[2] / w) * Math.min(1, field[3] / h)
  const flying = () => [...sparks, ...quiet].reduce((sum, p) => sum + p.hue, 0)
  return {
    el,
    flying,
    blink: (i: number, at: number, white = true, force = 1) => flash.add(i, at, white, force),
    size(w: number, h: number, room: number[]) {
      el.width = w
      el.height = h
      field = room
    },
    add(i: number, hue: number, at: number, lap: number, box: Box) {
      const { x, y, w, cell } = box, many = seen(box), [left, top, wide, high] = field, across = w / cell, px = x + (i % across + 0.5) * cell, py = y + (Math.floor(i / across) + 0.5) * cell
      const out = px < left || py < top || px > left + wide || py > top + high
      if (out || many > CROWD && Math.random() * many * LAND > MOST * lap) {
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
      const { x, y, w, cell } = box, paid = flying(), across = w / cell
      sparks = sparks.filter(p => now - p.at < LAND)
      quiet = quiet.filter(p => now - p.at < LAND)
      const busy = sparks.length > 0 || flash.any() || hover >= 0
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
      for (const p of sparks) drawSpark(g, p, now - p.at, ...spot(p), GOAL, look.bg)
      if (box.y < field[1]) inside()
      else g.save()
      if (seen(box) <= CROWD) for (const p of sparks) if (!p.read) number(g, p, now - p.at, ...spot(p))
      g.restore()
      return paid - flying()
    },
  }
}
