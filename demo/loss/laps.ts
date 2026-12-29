import type { Stage } from '../../core/rules/stage'
import type { Box } from '../../ui/board/view'
import { blinks, tile } from '../../ui/lap/blink'
import { drawGather } from '../../ui/lap/gather'
import { numbers } from '../../ui/lap/numbers'
import { chosen } from './choice'
import { losses } from './losses'

const LOSS = 2

export function laps(stage: Stage) {
  const el = Object.assign(document.createElement('canvas'), { className: 'laps' }), g = el.getContext('2d')!, flash = blinks(stage.w, stage.h), count = numbers(stage.w), grey = losses(stage, chosen)
  let blank = true, field = [0, 0, 0, 0], told = false
  return {
    el,
    blink: (i: number, at: number, force = 1) => flash.add(i, at, force),
    count(i: number, hue: number, auto: boolean, kind: number) {
      const seen = !auto || told
      if (kind === LOSS) grey.add(i, hue, auto, performance.now() / 1000, seen)
      if (seen && !(kind === LOSS && chosen()?.tag)) count.add(i, hue, auto, kind)
    },
    drop: count.drop,
    size(w: number, h: number, room: number[]) {
      el.width = w
      el.height = h
      field = room
    },
    draw(now: number, box: Box, hover: number, few: boolean) {
      const busy = flash.any() || count.any() || grey.any() || hover >= 0
      told = few
      if (busy || !blank) g.clearRect(0, 0, el.width, el.height)
      g.save()
      g.beginPath()
      g.rect(field[0], field[1], field[2], field[3])
      g.clip()
      grey.draw(g, now, box, few)
      if (hover >= 0) {
        g.fillStyle = 'rgb(255 255 255 / 8%)'
        g.fillRect(...tile(hover, box))
      }
      blank = !drawGather(g, stage, box) && !busy
      flash.draw(g, now, box)
      count.draw(g, now, box, few)
      grey.write(g, now, box)
      g.restore()
    },
  }
}
