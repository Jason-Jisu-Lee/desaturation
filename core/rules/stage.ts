import { hardware, upgrades, type Id } from '../../data/upgrades.ts'
import { worthOf, type Color } from './worth.ts'

export const GATHER = 0.6, GROW = 0.3

const LAP = 1.5, BASE = 10, DIRECT = 5

export type Kept = { reach: number, pixels: number, direct: boolean }

export type Stage = Kept & {
  board: number
  paid: boolean
  w: number
  h: number
  first: Color[]
  worth: number[]
  laps: number[]
  warm: number[]
  on: boolean[]
  started: boolean[]
  from: number[]
  beat: number
  hue: number
  seen: number
  levels: Record<Id, number>
}

export const newStage = (w: number, h: number, first: Color[]): Stage => ({
  reach: 0,
  pixels: 0,
  direct: false,
  board: 0,
  paid: false,
  w, h, first,
  worth: first.map(worthOf),
  laps: first.map(() => 0),
  warm: first.map(() => 0),
  on: first.map(() => false),
  started: first.map(() => false),
  from: first.map(() => -1),
  beat: 0,
  hue: 0,
  seen: 1,
  levels: { hue: 0, speed: 0, auto: 0, spread: 0, sync: 0 },
})

export const firstStage = () => newStage(1, 1, [[255, 84, 20]])

export const found = (s: Stage) => upgrades.find(u => u.from && u.from === s.board)

export function enter(s: Stage, board: number, { reach, pixels, direct }: Kept) {
  Object.assign(s, { board, reach, pixels, direct })
  if (found(s)) s.seen = 2
  return s
}

export function offered(s: Stage) {
  const list = upgrades.filter(u => u.from <= s.board && !(s.direct && u.id === 'speed')), fresh = found(s)
  return fresh ? [list[0], fresh, ...list.filter((u, i) => i && u !== fresh)] : list
}

const effects: Record<Id, (level: number) => number> = {
  hue: n => BASE * (1 + n),
  speed: n => 100 + n * 10,
  auto: n => n,
  spread: n => Math.min(100, n),
  sync: n => n,
}

export const effectOf = (s: Stage, id: Id, more = 0) => effects[id](s.levels[id] + more)

export function stats(s: Stage) {
  const gain = effectOf(s, 'hue'), lap = LAP / (s.direct ? DIRECT : effectOf(s, 'speed') / 100)
  return { gain, lap, spread: effectOf(s, 'spread') / 100, auto: s.levels.auto > 0, sync: s.levels.sync > 0, rate: gain / lap }
}

export const black = (s: Stage) => !s.worth.some(w => w)

export const tutorial = (s: Stage) => s.worth.length === 1 && !s.reach

export const untouched = (s: Stage) => !s.hue && !s.started.some(Boolean)

export function settle(s: Stage) {
  if (s.paid || !black(s)) return
  s.paid = true
  s.pixels += s.worth.length
  s.reach = Math.max(s.reach, s.board + 1)
}

export function accelerate(s: Stage) {
  if (s.direct || s.pixels < hardware.cost) return false
  s.pixels -= hardware.cost
  return s.direct = true
}
