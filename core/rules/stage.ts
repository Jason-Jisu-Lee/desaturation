import { upgrades, type Id, type PartId } from '../../data/upgrades.ts'
import { starters } from '../../data/starters.ts'
import { colorOf, worthOf, type Color } from './worth.ts'

export const GATHER = 0.6

const LAP = 2, DIRECT = 5, PAY = 2, LOSS = 20, KEPT = Array.from({ length: 11 }, (_, level) => Array.from({ length: 500 }, (_, n) => (1 - (LOSS - level) / 100) ** n))

export type Kept = { reach: number, pixels: number, known: number, perm: Record<PartId, number>, seen: Id[], hide: boolean }

export type Stage = Kept & {
  board: number
  paid: boolean
  w: number
  h: number
  first: Color[]
  worth: number[]
  laps: number[]
  ticks: number[]
  warm: number[]
  on: boolean[]
  started: boolean[]
  from: number[]
  far: number[]
  runs: number[]
  beat: number
  hue: number
  gone: number[]
  lead: number
  levels: Record<Id, number>
}

export const newStage = (w: number, h: number, first: Color[]): Stage => ({
  reach: 0,
  pixels: 0,
  known: 0,
  perm: { base: 0, spread: 0, direct: 0, double: 0 },
  board: 0,
  paid: false,
  w, h, first,
  worth: first.map(worthOf),
  laps: first.map(() => 0),
  ticks: first.map(() => 0),
  warm: first.map(() => 0),
  on: first.map(() => false),
  started: first.map(() => false),
  from: first.map(() => -1),
  far: first.map(() => 0),
  runs: first.map(() => 0),
  beat: 0,
  hue: 0,
  gone: [0, 0, 0],
  lead: -1,
  seen: ['speed'],
  hide: false,
  levels: { hue: 0, speed: 0, auto: 0, spread: 0, sync: 0, buffer: 0, size: 0, reach: 0, count: 0, loss: 0, fade: 0, bleach: 0 },
})

export const deep = (board: number) => board > 1 ? 2 : 1

const start = (board: number, [h, s, l]: Color) => worthOf([h, starters[board]?.sat ?? s, deep(board) > 1 ? l : 0])

export function shade(s: Stage, i: number): Color {
  if (!s.worth[i]) return [0, 0, 0]
  const [h, sat, l] = colorOf(s.worth[i]), [, s0, l0] = s.first[i], low = starters[s.board]?.sat
  return [h, low ? sat / low * s0 : sat, deep(s.board) > 1 ? l : l0]
}

export function firstStage() {
  const { w, h, colors } = starters[0], s = newStage(w, h, colors)
  return enter(s, 0, s)
}

export const found = (s: Stage) => upgrades.find(u => u.from && u.from === s.board)

export function enter(s: Stage, board: number, { reach, pixels, known, perm, seen, hide }: Kept) {
  Object.assign(s, { board, reach, pixels, known, perm, hide, worth: s.first.map(c => start(board, c)) })
  s.levels.auto = +!!perm.base
  s.seen = [...new Set<Id>(['speed', found(s)?.id ?? 'speed', ...seen])]
  return s
}

export function offered(s: Stage) {
  const list = upgrades.filter(u => u.sat ? s.board : !u.from || s.worth.length > 1 && (u.from <= s.board || s.seen.includes(u.id))), fresh = found(s)
  return fresh ? [list[0], fresh, ...list.filter((u, i) => i && u !== fresh)] : list
}

const effects: Record<Id, (level: number) => number> = {
  hue: n => 1 + n,
  speed: n => Math.round(100 * 1.2 ** n),
  auto: n => n,
  spread: n => Math.min(100, 1 + n),
  sync: n => n,
  buffer: n => n ? 21 - n : Infinity,
  size: n => 2 + n,
  reach: n => LOSS - n,
  count: n => 1 + n,
  loss: n => n && (4 + n) / 5,
  fade: n => n && 10 + 10 * n,
  bleach: n => n && 7 + 3 * n,
}

export const effectOf = (s: Stage, id: Id, more = 0) => effects[id](s.levels[id] + more) * (id === 'hue' ? 1 + s.perm.base : 1)

export function stats(s: Stage) {
  const gain = effectOf(s, 'hue'), lap = LAP * 100 / effectOf(s, 'speed') / (s.perm.direct ? DIRECT : 1), double = s.perm.double * 0.05, auto = s.levels.auto > 0
  const every = effectOf(s, 'buffer'), size = effectOf(s, 'size'), boost = (1 + double) * (1 + (size - 1) / every)
  const loss = effectOf(s, 'loss') / 100, fade = effectOf(s, 'fade') / 100, bleach = effectOf(s, 'bleach') / 100, per = gain * boost * (1 + fade / 2) + (loss + bleach / every) * 256
  return { gain, lap, double, every, size, loss, fade, bleach, per, auto, beam: !s.perm.direct, spread: s.perm.spread ? effectOf(s, 'spread') / 100 : 0, count: effectOf(s, 'count'), sync: s.levels.sync > 0, rate: auto ? per / lap : 0 }
}

export const kept = (s: Stage, i: number) => KEPT[s.levels.reach][Math.min(s.far[i], 499)]

export const black = (s: Stage) => !s.worth.some(w => w)

export const tutorial = (s: Stage) => s.worth.length === 1 && !s.reach

export const untouched = (s: Stage) => !s.hue && !s.started.some(Boolean)

export function settle(s: Stage) {
  if (s.paid || !black(s)) return
  s.paid = true
  s.pixels += s.worth.length * PAY
  s.reach = Math.max(s.reach, s.board + 1)
  s.known = Math.max(s.known, deep(s.board))
}
