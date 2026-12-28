import { upgrades, type Id, type Upgrade } from '../../data/upgrades.ts'
import { fromRgb, worthOf, type Color } from './worth.ts'

export const RUN = 7, GATHER = 0.6, GROW = 0.3

const LAP = 1.5

export type Stage = {
  board: number
  reach: number
  w: number
  h: number
  first: Color[]
  worth: number[]
  laps: number[]
  left: number[]
  warm: number[]
  started: boolean[]
  moves: number
  hue: number
  seen: number
  levels: Record<Id, number>
}

export const newStage = (w: number, h: number, first: Color[]): Stage => ({
  board: 0,
  reach: 0,
  w, h, first,
  worth: first.map(worthOf),
  laps: first.map(() => 0),
  left: first.map(() => 0),
  warm: first.map(() => 0),
  started: first.map(() => false),
  moves: 1,
  hue: 0,
  seen: 1,
  levels: { hue: 0, beam: 0, speed: 0, auto: 0, twice: 0 },
})

export const firstStage = () => newStage(1, 1, [fromRgb(240, 79, 120)])

const effects: Record<Id, (level: number) => number> = {
  hue: n => 1 + n,
  beam: n => n,
  speed: n => 1 + n / 10,
  auto: n => n,
  twice: n => n * 5,
}

export const effectOf = (s: Stage, id: Id, more = 0) => effects[id](s.levels[id] + more)

export function stats(s: Stage) {
  const gain = effectOf(s, 'hue'), lap = LAP / effectOf(s, 'speed'), twice = effectOf(s, 'twice') / 100
  return { gain, lap, twice, beam: s.levels.beam > 0, auto: s.levels.auto > 0, rate: gain / lap * (1 + twice) }
}

export const untouched = (s: Stage) => !s.hue && !Object.values(s.levels).some(Boolean)

export const costOf = (s: Stage, u: Upgrade) => Math.round(u.cost * u.growth ** s.levels[u.id])

export const black = (s: Stage) => !s.worth.some(w => w)

export const topped = (s: Stage, u: Upgrade) => s.levels[u.id] === u.top

export const running = (s: Stage, i: number) => s.worth[i] > 0 && s.started[i] && (s.levels.auto > 0 || s.left[i] > 0)

export const gathering = (s: Stage, i: number) => running(s, i) && s.warm[i] < GATHER

export function buy(s: Stage, id: Id) {
  const u = upgrades.find(u => u.id === id)!, cost = costOf(s, u)
  if (topped(s, u) || !(s.hue >= cost)) return false
  if (id === 'auto') s.warm = s.warm.map((v, i) => running(s, i) ? v : 0)
  s.hue -= cost
  s.levels[id]++
  return true
}

export function reveal(s: Stage) {
  const next = upgrades[s.seen]
  if (!next || !s.levels[upgrades[s.seen - 1].id] || s.hue < next.cost / 2) return false
  s.seen++
  return true
}

export function press(s: Stage, i: number) {
  const hue = Math.min(s.worth[i], effectOf(s, 'hue'))
  s.worth[i] -= hue
  if (!s.worth[i] || !s.levels.beam || !s.started[i] && !s.moves) return hue
  if (!running(s, i)) s.warm[i] = 0
  if (!s.started[i]) s.moves--
  s.started[i] = true
  s.left[i] = RUN
  return hue
}

export function step(s: Stage, dt: number, lapped: (i: number, hue: number, twice: boolean) => void, launched: (i: number) => void = () => {}, roll = Math.random) {
  const { gain, lap, twice, auto } = stats(s)
  for (let i = 0; i < s.worth.length; i++) {
    if (!running(s, i)) continue
    const hold = Math.min(dt, Math.max(0, GATHER - s.warm[i]))
    if (hold) {
      s.warm[i] = hold < dt ? GATHER : s.warm[i] + hold
      if (s.warm[i] < GATHER) continue
      launched(i)
    }
    const t = auto ? dt - hold : Math.min(dt - hold, s.left[i]), was = Math.floor(s.laps[i])
    if (!auto) s.left[i] -= t
    s.warm[i] = Math.min(GATHER + GROW, s.warm[i] + t)
    s.laps[i] += t / lap
    for (let n = Math.floor(s.laps[i]) - was; n > 0 && s.worth[i]; n--) {
      const both = roll() < twice, hue = Math.min(s.worth[i], both ? gain * 2 : gain)
      s.worth[i] -= hue
      lapped(i, hue, both)
    }
  }
}
