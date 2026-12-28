import { stats, type Stage } from '../../core/rules/stage'
import { colorOf, toRgb, type Color } from '../../core/rules/worth'

const HELD = 150

const part = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)))

export const held = (gain: number) => part(gain, HELD, HELD + 20)

export function shown(stage: Stage, i: number): Color {
  const { gain, rate } = stats(stage), [h, s, l] = colorOf(stage.worth[i]), [h0, s0] = stage.first[i], turn = (h0 - h + 384) % 256 - 128
  return [(h + turn * held(gain) + 256) % 256, s + (s0 - s) * part(rate, 2200, 4300), l]
}

export const face = (stage: Stage, i: number) => toRgb(shown(stage, i))
