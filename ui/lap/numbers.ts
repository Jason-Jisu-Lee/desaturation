import { short } from '../../core/rules/short'
import { lane } from '../board/socket'
import type { Box } from '../board/view'
import { print } from './print'
import { stamps } from './stamps'

const LIFE = 0.7, STEPS = 8, TINTS = ['#7cc8ff', '#fff'], KINDS = ['', '#ffd84a', '#ff9bd2']

type Shown = { i: number, at: number, text: string, auto: boolean, kind: number, u: number, v: number }

const middling = () => (Math.random() + Math.random() + Math.random()) / 3

export function numbers(across: number) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), sheet = stamps(), press = print(sheet)
  let shown: Shown[] = []
  return {
    drop: press.drop,
    any: () => shown.length > 0,
    add(i: number, hue: number, auto: boolean, kind: number) {
      shown.push({ i, at: -1, text: '-' + short(hue), auto, kind, u: middling(), v: middling() })
    },
    draw(g: CanvasRenderingContext2D, now: number, { x, y, cell }: Box, few: boolean) {
      const size = cell >= 150 ? 2 : cell >= 96 ? 1.5 : 1, big = cell >= 150 ? 3 : cell >= 96 ? 2 : 1.5, edge = lane(cell) + size * 6
      shown = shown.filter(s => (few || !s.auto) && (s.at < 0 || now - s.at < LIFE))
      sheet.trim()
      for (const kind of [0, 2, 1]) for (const s of shown) {
        if (s.kind !== kind) continue
        if (s.at < 0) s.at = now
        const part = sheet.get(s.text, KINDS[kind] || TINTS[+s.auto], kind === 1 ? big : size), age = (now - s.at) / LIFE, rise = calm.matches ? 0 : Math.floor(age * STEPS) * size * 2
        const left = x + s.i % across * cell, top = y + Math.floor(s.i / across) * cell
        const wide = Math.max(0, cell - 2 * edge - part.w + size * 6), high = Math.max(0, cell - 2 * edge - size * (20 + STEPS * 2))
        const px = left + cell / 2 + (s.auto ? (s.u - 0.5) * wide : 0)
        const py = s.auto ? top + cell - edge - size * 10 - s.v * high : cell < 64 ? top - 8 : top + cell * 0.32
        press.add(part, Math.round(px - part.w / 2), Math.round(py - rise - part.h / 2), Math.min(1, (1 - age) * 2.5))
      }
      press.flush(g)
    },
  }
}
