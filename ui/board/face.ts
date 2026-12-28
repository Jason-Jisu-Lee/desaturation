import { colorOf, toRgb } from '../../core/rules/worth'
import type { Stage } from '../../core/rules/stage'

const part = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)))

export function face(stage: Stage, i: number, rate: number) {
  const [h, s, l] = colorOf(stage.worth[i]), [h0, s0] = stage.first[i], turn = (h0 - h + 384) % 256 - 128
  return toRgb([h + turn * part(rate, 24, 96), s + (s0 - s) * part(rate, 2200, 4300), l])
}
