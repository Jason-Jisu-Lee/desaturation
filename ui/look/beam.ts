import type { Look } from '../../data/colors'

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k)
const hex = (s: string) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16))
const css = (c: number[]) => `rgb(${c.map(Math.round).join()})`

export function tones(look: Look, face: number[]) {
  const top = Math.max(...face, 1), own = face.map(v => v * 255 / top), grey = own.map(() => own.reduce((a, b) => a + b) / 3)
  const [a, b] = [[[214, 220, 230], [148, 162, 186]], [own, mix(own, [0, 0, 0], 0.3)], [hex(look.accent), mix(hex(look.accent), [0, 0, 0], 0.3)], [own, grey]][look.beam]
  return ['#fff', css(a), css(b)]
}
