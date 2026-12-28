import type { Box } from '../board/view'
import { lane } from '../board/socket'

const BLINK = 0.07, TINY = 12

type Blink = { at: number, white: boolean, force: number }

export const tile = (i: number, { x, y, w, cell }: Box) => {
  const m = cell < TINY ? 0 : lane(cell), across = Math.round(w / cell)
  return [x + i % across * cell + m, y + Math.floor(i / across) * cell + m, cell - m * 2, cell - m * 2] as const
}

export function blinks(across: number, down: number) {
  const list = new Map<number, Blink>(), el = Object.assign(document.createElement('canvas'), { width: across, height: down }), small = el.getContext('2d')!, ink = small.createImageData(across, down)
  return {
    any: () => list.size > 0,
    add: (i: number, at: number, white: boolean, force: number) => list.set(i, { at, white, force }),
    draw(g: CanvasRenderingContext2D, now: number, box: Box) {
      const tiny = box.cell < TINY
      for (const [i, b] of list) if (now - b.at >= BLINK) list.delete(i)
      if (!list.size) return
      if (tiny) ink.data.fill(0)
      for (const [i, b] of list) {
        const alpha = (now - b.at < BLINK / 2 ? 0.4 : 0.18) * b.force
        if (tiny) {
          if (b.white) ink.data.fill(255, i * 4, i * 4 + 3)
          ink.data[i * 4 + 3] = alpha * 255
          continue
        }
        g.globalAlpha = alpha
        g.fillStyle = b.white ? '#fff' : '#000'
        g.fillRect(...tile(i, box))
      }
      g.globalAlpha = 1
      if (!tiny) return
      small.putImageData(ink, 0, 0)
      g.imageSmoothingEnabled = false
      g.drawImage(el, box.x, box.y, box.w, box.h)
    },
  }
}
