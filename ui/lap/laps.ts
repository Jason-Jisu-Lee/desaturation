import type { Stage } from '../../core/rules/stage'
import type { Box } from '../board/view'
import { blinks, tile } from './blink'
import { drawGather } from './gather'
import { numbers } from './numbers'

export function laps(stage: Stage) {
  const el = Object.assign(document.createElement('canvas'), { className: 'laps' }), g = el.getContext('2d')!, flash = blinks(stage.w, stage.h), count = numbers(stage.w)
  let blank = true, field = [0, 0, 0, 0]
  return {
    el,
    blink: (i: number, at: number, force = 1) => flash.add(i, at, force),
    count: count.add,
    drop: count.drop,
    size(w: number, h: number, room: number[]) {
      el.width = w
      el.height = h
      field = room
    },
    draw(now: number, box: Box, hover: number, few: boolean) {
      const busy = flash.any() || count.any() || hover >= 0
      if (busy || !blank) g.clearRect(0, 0, el.width, el.height)
      g.save()
      g.beginPath()
      g.rect(field[0], field[1], field[2], field[3])
      g.clip()
      if (hover >= 0) {
        g.fillStyle = 'rgb(255 255 255 / 8%)'
        g.fillRect(...tile(hover, box))
      }
      blank = !drawGather(g, stage, box) && !busy
      flash.draw(g, now, box)
      count.draw(g, now, box, few)
      g.restore()
    },
  }
}
