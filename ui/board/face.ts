import { kept, stats, type Stage } from '../../core/rules/stage'
import { colorOf, toRgb, type Color } from '../../core/rules/worth'

const HELD = 400, CALM = 0.7

const part = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)))

export function shown(stage: Stage, i: number, { rate, lap } = stats(stage)): Color {
  const [h, s, l] = colorOf(stage.worth[i]), [h0, s0] = stage.first[i], keep = kept(stage, i), own = rate * keep * keep, turn = (h0 - h + 384) % 256 - 128
  return [(h + turn * (lap / keep < CALM ? part(own, HELD, HELD + 60) : 0) + 256) % 256, s + (s0 - s) * part(own, 2200, 4300), l]
}

export const face = (stage: Stage, i: number, now = stats(stage)) => toRgb(shown(stage, i, now))
