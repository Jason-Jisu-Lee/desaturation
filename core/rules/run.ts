import { next } from './next.ts'
import { GATHER, GROW, stats, type Stage } from './stage.ts'

const PART = 1, PARTS = 600

export type Hit = (i: number, hue: number) => void

export const gathering = (s: Stage, i: number) => s.on[i] && s.warm[i] < GATHER

export function align(s: Stage, i: number) {
  s.laps[i] = Math.floor(s.laps[i]) + (s.levels.sync ? s.beat % 1 : 0)
}

export function hit(s: Stage, i: number, told: Hit = () => {}) {
  const hue = Math.min(s.worth[i], stats(s).gain)
  s.worth[i] -= hue
  s.hue += hue
  if (!s.worth[i]) stop(s, i)
  told(i, hue)
}

function stop(s: Stage, i: number) {
  s.on[i] = false
  s.laps[i] = Math.floor(s.laps[i])
}

export function start(s: Stage, i: number, from: number, told?: Hit) {
  s.on[i] = s.started[i] = true
  s.from[i] = from
  s.warm[i] = from < 0 || s.direct ? GATHER : 0
  align(s, i)
  if (s.warm[i]) hit(s, i, told)
}

export function press(s: Stage, i: number, told?: Hit) {
  if (s.on[i] || !s.worth[i]) return false
  start(s, i, -1, told)
  return true
}

export function step(s: Stage, dt: number, told?: Hit, roll = Math.random) {
  const parts = Math.min(PARTS, Math.ceil(dt / PART))
  if (parts > 1) {
    for (let k = 0; k < parts; k++) step(s, dt / parts, told, roll)
    return
  }
  const { lap, spread, auto, sync } = stats(s), caught: [number, number][] = []
  if (sync) s.beat = (s.beat + dt / lap) % 1
  for (let i = 0; i < s.worth.length; i++) {
    if (!s.on[i]) continue
    let t = dt
    if (s.warm[i] < GATHER) {
      const hold = Math.min(t, GATHER - s.warm[i])
      s.warm[i] = hold < t ? GATHER : s.warm[i] + hold
      if (s.warm[i] < GATHER) continue
      t = sync ? 0 : t - hold
      align(s, i)
      hit(s, i, told)
      if (!s.on[i]) continue
    }
    const was = Math.floor(s.laps[i])
    s.warm[i] = Math.min(GATHER + GROW, s.warm[i] + t)
    s.laps[i] += t / lap
    for (let n = Math.floor(s.laps[i]) - was; n > 0 && s.on[i]; n--) {
      if (spread && roll() < spread) {
        const to = next(s, i, k => s.worth[k] > 0, k => !s.on[k], roll)
        if (to >= 0) caught.push([to, i])
      }
      if (auto) hit(s, i, told)
      else stop(s, i)
    }
  }
  for (const [to, from] of caught) if (!s.on[to] && s.worth[to]) start(s, to, from, told)
}
