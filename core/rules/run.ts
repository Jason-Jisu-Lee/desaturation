import { next } from './next.ts'
import { GATHER, stats, type Stage } from './stage.ts'

const PART = 1, PARTS = 600, HUES = 256, SATS = 101, FEW = 8, SIZES = [1, HUES, HUES * SATS]

export type Hit = (i: number, hue: number, auto: boolean) => void

export const gathering = (s: Stage, i: number) => s.on[i] && s.warm[i] < GATHER

export function align(s: Stage, i: number) {
  s.ticks[i] = s.levels.sync ? s.beat : 0
}

function learn(s: Stage, i: number, hue: number) {
  const left = s.worth[i] % (s.known ? HUES * SATS : HUES)
  if (hue < left) return hue
  s.known++
  return left || hue
}

export function hit(s: Stage, i: number, told: Hit = () => {}, { gain, autoGain, double } = stats(s), n = 1, roll = Math.random, auto = false) {
  let times = n > FEW ? n + Math.round(n * double) : n
  if (double && n <= FEW) for (let k = 0; k < n; k++) if (roll() < double) times++
  let hue = Math.min(s.worth[i], (auto ? autoGain : gain) * times)
  if (s.known < 2) hue = learn(s, i, hue)
  const was = s.worth[i], now = s.worth[i] -= hue
  s.hue += hue
  for (const [k, size] of SIZES.entries()) s.gone[k] += Math.floor(was / size) - Math.floor(now / size)
  if (!s.worth[i]) stop(s, i)
  told(i, hue, auto)
}

function stop(s: Stage, i: number) {
  s.on[i] = false
  s.laps[i] = Math.floor(s.laps[i])
}

export function start(s: Stage, i: number, from: number, told?: Hit, roll?: () => number) {
  const now = stats(s)
  if (!s.started[i]) align(s, i)
  s.started[i] = true
  if (from >= 0 && now.auto) return hit(s, i, told, now, 1, roll, true)
  s.on[i] = true
  s.from[i] = from
  s.warm[i] = from < 0 || !now.beam ? GATHER : 0
  if (s.warm[i]) hit(s, i, told, now, 1, roll)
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
  const now = stats(s), { lap, wait: every, spread, auto, sync } = now, caught: [number, number][] = [], idle = (i: number) => !(auto ? s.started : s.on)[i]
  if (sync) s.beat = (s.beat + dt / every) % 1
  const catches = (i: number, n: number) => {
    if (!spread || roll() >= 1 - (1 - spread) ** n) return
    const to = next(s, i, k => s.worth[k] > 0, idle, roll)
    if (to >= 0) caught.push([to, i])
  }
  for (let i = 0; i < s.worth.length; i++) {
    if (s.on[i]) {
      const wait = GATHER - s.warm[i], t = dt - Math.max(0, wait), was = Math.floor(s.laps[i])
      if (wait > 0) {
        s.warm[i] = Math.min(GATHER, s.warm[i] + dt)
        if (t >= 0) hit(s, i, told, now, 1, roll)
      }
      if (s.on[i] && t > 0) s.laps[i] += t / lap
      if (Math.floor(s.laps[i]) > was) {
        stop(s, i)
        catches(i, 1)
      }
    }
    if (!auto || !s.started[i] || !s.worth[i]) continue
    s.ticks[i] += dt / every
    const n = Math.floor(s.ticks[i])
    if (!n) continue
    s.ticks[i] %= 1
    catches(i, n)
    hit(s, i, told, now, n, roll, true)
  }
  for (const [to, from] of caught) if (idle(to) && s.worth[to]) start(s, to, from, told, roll)
}
