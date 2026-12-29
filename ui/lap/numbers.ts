import { short } from '../../core/rules/short'
import { lane } from '../board/socket'
import type { Box } from '../board/view'

const LIFE = 0.7, STEPS = 8, INK = '#08090d', TINTS = ['#7cc8ff', '#fff']

const middling = () => (Math.random() + Math.random() + Math.random()) / 3

export function numbers(across: number) {
  const kinds = TINTS.map(tint => ({ tint, owed: new Map<number, number>(), shown: new Map<number, { at: number, text: string, u: number, v: number }>() }))
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  return {
    any: () => kinds.some(k => k.owed.size || k.shown.size),
    add(i: number, hue: number, auto: boolean) {
      const { owed } = kinds[+auto]
      owed.set(i, (owed.get(i) ?? 0) + hue)
    },
    draw(g: CanvasRenderingContext2D, now: number, { x, y, cell }: Box, few: boolean) {
      if (!few) {
        kinds[1].owed.clear()
        kinds[1].shown.clear()
      }
      const size = cell >= 150 ? 2 : cell >= 96 ? 1.5 : 1
      g.font = `${size * 56 / 3}px 'Jersey 10', monospace`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.lineJoin = 'miter'
      g.lineWidth = size * 4
      g.strokeStyle = INK
      kinds.forEach(({ tint, owed, shown }, auto) => {
        for (const [i, s] of shown) if (now - s.at >= LIFE) shown.delete(i)
        for (const [i, hue] of owed) {
          if (auto && shown.has(i)) continue
          shown.set(i, { at: now, text: '-' + short(hue), u: middling(), v: middling() })
          owed.delete(i)
        }
        g.fillStyle = tint
        for (const [i, { at, text, u: dx, v: dy }] of shown) {
          const u = (now - at) / LIFE, rise = calm.matches ? 0 : Math.floor(u * STEPS) * size * 2
          const left = x + i % across * cell, top = y + Math.floor(i / across) * cell, edge = lane(cell) + size * 6
          const wide = Math.max(0, cell - 2 * edge - g.measureText(text).width), high = Math.max(0, cell - 2 * edge - size * (20 + STEPS * 2))
          const px = Math.round(left + cell / 2 + (auto ? (dx - 0.5) * wide : 0))
          const from = auto ? top + cell - edge - size * 10 - dy * high : cell < 64 ? top - 8 : top + cell * 0.32
          g.globalAlpha = Math.min(1, (1 - u) * 2.5)
          g.strokeText(text, px, Math.round(from - rise))
          g.fillText(text, px, Math.round(from - rise))
        }
      })
      g.globalAlpha = 1
    },
  }
}
