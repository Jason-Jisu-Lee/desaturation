import { short } from '../../core/rules/short'
import { lane } from '../board/socket'
import type { Box } from '../board/view'
import { print } from './print'
import { widthOf, type Text } from './stamps'

const LIFE = 0.7, RISE = 14, CLICK = 0, AUTO = 1, KINDS = [0, 2, 3], TINTS = ['#7cc8ff', '#ffffff', '#ffd84a', '#ff9bd2', '#08090d']

type Shown = { i: number, at: number, text: Text, auto: boolean, kind: number, u: number, v: number }

const middling = () => (Math.random() + Math.random() + Math.random()) / 3

export function numbers(across: number) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), press = print(TINTS)
  let shown: Shown[] = []
  return {
    drop: press.drop,
    any: () => shown.length > 0,
    add(i: number, hue: number, auto: boolean, kind: number) {
      shown.push({ i, at: -1, text: press.read('-' + short(hue)), auto, kind, u: middling(), v: middling() })
    },
    draw(g: CanvasRenderingContext2D, now: number, { x, y, cell }: Box, few: boolean) {
      const size = cell >= 150 ? 2 : cell >= 96 ? 1.5 : 1, big = cell >= 150 ? 3 : cell >= 96 ? 2 : 1.5, edge = lane(cell) + size * 6, still = calm.matches
      shown = shown.filter(s => (few || !s.auto) && (s.at < 0 || now - s.at < LIFE))
      for (const kind of [0, 2, 1]) for (const s of shown) {
        if (s.kind !== kind) continue
        if (s.at < 0) s.at = now
        const own = kind === 1 ? big : size, age = (now - s.at) / LIFE, rise = still ? 0 : age * RISE * size
        const left = x + s.i % across * cell, top = y + Math.floor(s.i / across) * cell
        const wide = Math.max(0, cell - 2 * edge - widthOf(s.text, own) + size * 6), high = Math.max(0, cell - 2 * edge - size * (22 + RISE))
        const px = left + cell / 2 + (s.auto ? (s.u - 0.5) * wide : 0)
        const py = s.auto ? top + cell - edge - size * 10 - s.v * high : cell < 64 ? top - 8 : top + cell * 0.32
        press.add(s.text, own, KINDS[kind] || (s.auto ? AUTO : CLICK), px, py - rise, Math.min(1, (1 - age) * 2.5))
      }
      press.flush(g)
    },
  }
}
