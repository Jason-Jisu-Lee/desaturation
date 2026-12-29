import type { Stage } from '../../core/rules/stage'
import { face } from '../../ui/board/face'
import type { Box } from '../../ui/board/view'
import { tile } from '../../ui/lap/blink'
import { greyOf, shade, type Loss } from './loss'
import { alive, drawTags, mark, type Tag } from './tags'

const LEAST = 24, REST = 0.55, SATS = 256

const middling = () => (Math.random() + Math.random() + Math.random()) / 3

export function losses(stage: Stage, design: () => Loss | null) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), list = new Map<number, { at: number, tag: Tag }>(), last = new Map<number, number>()
  let small = false, tags: Tag[] = []
  return {
    any: () => list.size + tags.length > 0,
    add(i: number, hue: number, auto: boolean, now: number, told: boolean) {
      const own = design(), tag = { i, at: now, text: '-' + hue / SATS, color: face(stage, i), auto, u: middling(), v: middling() }
      if (own?.tag && told) tags.push(tag)
      if (!own || small || calm.matches || now - (last.get(i) ?? -1) < REST) return
      last.set(i, now)
      list.set(i, { at: now, tag })
    },
    draw(g: CanvasRenderingContext2D, now: number, box: Box, few: boolean) {
      const own = design()
      small = box.cell < LEAST
      if (!own || small) list.clear()
      if (own) for (const [i, { at, tag }] of list) {
        const k = (now - at) / own.long, [x, y, s] = tile(i, box), area = { x, y, s }, color = face(stage, i), cast = box.cell >= 96 ? 3 : box.cell >= 64 ? 2 : 0
        if (k >= 1) list.delete(i)
        else if (x + s > 0 && y + s > 0 && x < g.canvas.width && y < g.canvas.height) for (const [tone, inset] of cast ? [[shade(color), 0], [color, cast]] as const : [[color, 0]] as const) {
          const grey = greyOf(tone)
          g.save()
          g.beginPath()
          g.rect(x + inset, y + inset, s - inset, s - inset)
          g.clip()
          own.draw(g, k, area, alpha => `rgb(${grey} ${grey} ${grey} / ${alpha})`, tag.u, few && own.tag ? mark(tag, now, box, false) : { x: x + s * 0.4, y: y + s * 0.4, s: s * 0.2 })
          g.restore()
        }
      }
    },
    write(g: CanvasRenderingContext2D, now: number, box: Box) {
      tags = design()?.tag ? alive(tags, now) : []
      drawTags(g, tags, now, box, calm.matches)
    },
  }
}
