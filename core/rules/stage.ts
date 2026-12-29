import { upgrades, type Id, type Upgrade } from '../../data/upgrades.ts'
import { next } from './next.ts'
import { worthOf, type Color } from './worth.ts'

export const RUN = 7, GATHER = 0.6, GROW = 0.3

const LAP = 1.5, PART = 1, PARTS = 600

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
  from: number[]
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
  from: first.map(() => -1),
  hue: 0,
  seen: 1,
  levels: { hue: 0, beam: 0, spread: 0, speed: 0, auto: 0, twice: 0 },
})

export const firstStage = () => newStage(1, 1, [[255, 84, 63]])

const effects: Record<Id, (level: number) => number> = {
  hue: n => 1 + n,
  beam: n => n,
  spread: n => n * 5,
  speed: n => 1 + n / 10,
  auto: n => n,
  twice: n => n * 5,
}

export const effectOf = (s: Stage, id: Id, more = 0) => effects[id](s.levels[id] + more)

export function stats(s: Stage) {
  const gain = effectOf(s, 'hue'), lap = LAP / effectOf(s, 'speed'), twice = effectOf(s, 'twice') / 100, spread = effectOf(s, 'spread') / 100
  return { gain, lap, twice, spread, beam: s.levels.beam > 0, auto: s.levels.auto > 0, rate: gain / lap * (1 + twice) }
}

export const offered = (s: Stage) => upgrades.filter(u => u.id !== 'spread' || s.worth.length > 1)

export const untouched = (s: Stage) => !s.hue && !Object.values(s.levels).some(Boolean)

export const costOf = (s: Stage, u: Upgrade) => Math.round(u.cost * u.growth ** s.levels[u.id])

export const black = (s: Stage) => !s.worth.some(w => w)

export const tutorial = (s: Stage) => s.worth.length === 1 && !s.reach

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
  const list = offered(s), more = list[s.seen]
  if (!more || !s.levels[list[s.seen - 1].id] || s.hue < more.cost / 2) return false
  s.seen++
  return true
}

function start(s: Stage, i: number, from: number) {
  if (!running(s, i)) {
    s.warm[i] = 0
    s.from[i] = from
  }
  s.started[i] = true
  s.left[i] = RUN
}

export function press(s: Stage, i: number) {
  const hue = Math.min(s.worth[i], effectOf(s, 'hue'))
  s.worth[i] -= hue
  if (s.worth[i] && s.levels.beam && (s.started[i] || !s.started.some((v, k) => v && s.worth[k]))) start(s, i, -1)
  return hue
}

export function step(s: Stage, dt: number, lapped: (i: number, hue: number, twice: boolean) => void, launched: (i: number) => void = () => {}, roll = Math.random) {
  const parts = Math.min(PARTS, Math.ceil(dt / PART))
  if (parts > 1) {
    for (let k = 0; k < parts; k++) step(s, dt / parts, lapped, launched, roll)
    return
  }
  const { gain, lap, twice, spread, auto } = stats(s)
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
      if (!spread || roll() >= spread) continue
      const to = next(s, i, k => s.worth[k] > 0, k => !running(s, k), roll)
      if (to >= 0) start(s, to, i)
    }
  }
}
