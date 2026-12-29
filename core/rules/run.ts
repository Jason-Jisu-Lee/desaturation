import { next } from './next.ts'
import { GATHER, kept, stats, type Stage } from './stage.ts'

const PART = 1, SPARE = 200, HUES = 256, SATS = 101, FEW = 8, SIZES = [1, HUES, HUES * SATS]

export type Hit = (i: number, hue: number, auto: boolean, kind: number) => void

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

function take(s: Stage, i: number, most: number, bonus: number, told: Hit, auto: boolean, kind: number) {
  let hue = Math.min(s.worth[i], most)
  if (s.known < 2) hue = learn(s, i, hue)
  const was = s.worth[i], now = s.worth[i] -= hue, sats = s.gone[1]
  for (const [k, size] of SIZES.entries()) s.gone[k] += Math.floor(was / size) - Math.floor(now / size)
  s.hue += hue + (s.gone[1] - sats) * bonus
  if (!s.worth[i]) stop(s, i)
  told(i, hue, auto, kind)
}

export function hit(s: Stage, i: number, told: Hit = () => {}, { gain, double, every, size, loss, fade, bonus, bleach } = stats(s), n = 1, roll = Math.random, auto = false) {
  const lucky = (chance: number) => {
    if (!chance || n > FEW) return Math.round(n * chance)
    let hits = 0
    for (let k = 0; k < n; k++) if (roll() < chance) hits++
    return hits
  }
  const full = Math.floor((s.runs[i] + n) / every), left = Math.floor(s.worth[i] / HUES) % SATS / 100
  const times = (n + lucky(double)) * (1 + full * (size - 1) / n), sats = lucky(loss) + full * bleach
  if (every < Infinity) s.runs[i] = (s.runs[i] + n) % every
  take(s, i, Math.round(Math.max(1, Math.round(gain * kept(s, i) * (1 + fade * (1 - left)))) * times), bonus, told, auto, full ? 1 : 0)
  if (sats && s.worth[i]) take(s, i, sats * HUES, bonus, told, auto, 2)
}

function stop(s: Stage, i: number) {
  s.on[i] = false
  s.laps[i] = Math.floor(s.laps[i])
}

function start(s: Stage, i: number, from: number) {
  const { auto, beam } = stats(s)
  if (!s.started[i]) align(s, i)
  s.started[i] = true
  s.lead = i
  s.far[i] = from < 0 ? 0 : s.far[from] + Math.abs(i % s.w - from % s.w) + Math.abs(Math.floor(i / s.w) - Math.floor(from / s.w))
  if (from >= 0 && auto) return
  s.on[i] = true
  s.from[i] = from
  s.warm[i] = from < 0 || !beam ? GATHER : 0
}

const alive = (s: Stage, i: number) => s.started[i] && s.worth[i] > 0

export function ready(s: Stage, i: number) {
  if (s.started[i] || !s.worth[i]) return s.worth[i] > 0
  if (s.lead >= 0 && !alive(s, s.lead)) s.lead = s.started.findIndex((_, k) => alive(s, k))
  return s.lead < 0
}

export function nearest(s: Stage, i: number) {
  const far = (k: number) => Math.hypot(k % s.w - i % s.w, Math.floor(k / s.w) - Math.floor(i / s.w))
  return s.started.reduce((best, _, k) => alive(s, k) && far(k) < far(best) ? k : best, s.lead)
}

export function press(s: Stage, i: number) {
  if (s.on[i] || !ready(s, i)) return false
  start(s, i, -1)
  return true
}

export function step(s: Stage, dt: number, told?: Hit, roll = Math.random) {
  const until = performance.now() + SPARE
  while (dt > 0) {
    const part = performance.now() < until ? Math.min(dt, PART) : dt
    move(s, part, told, roll)
    dt -= part
  }
}

function move(s: Stage, dt: number, told: Hit | undefined, roll: () => number) {
  const now = stats(s), { lap, spread, count, auto, sync } = now, caught: [number, number][] = [], idle = (i: number) => !(auto ? s.started : s.on)[i]
  const beat = s.beat + dt / lap
  if (sync) s.beat = beat % 1
  const catches = (i: number, n: number) => {
    if (!spread || roll() >= 1 - (1 - spread) ** n) return
    for (let k = 0, took: number[] = []; k < count; k++) {
      const to = next(s, i, j => s.worth[j] > 0, j => idle(j) && !took.includes(j), roll)
      if (to < 0) return
      took.push(to)
      caught.push([to, i])
    }
  }
  for (let i = 0; i < s.worth.length; i++) {
    if (s.on[i]) {
      const wait = GATHER - s.warm[i], t = dt - Math.max(0, wait), was = Math.floor(s.laps[i])
      if (wait > 0) s.warm[i] = Math.min(GATHER, s.warm[i] + dt)
      if (t > 0) s.laps[i] += t / lap * kept(s, i)
      if (Math.floor(s.laps[i]) > was) {
        stop(s, i)
        catches(i, 1)
        hit(s, i, told, now, 1, roll)
      }
    }
    if (!auto || !s.started[i] || !s.worth[i]) continue
    s.ticks[i] += dt / lap * kept(s, i)
    if (sync && beat < 1) continue
    const n = Math.floor(s.ticks[i])
    if (!n) continue
    s.ticks[i] %= 1
    catches(i, n)
    if (told) for (let k = 0; k < n && s.worth[i]; k++) hit(s, i, told, now, 1, roll, true)
    else hit(s, i, told, now, n, roll, true)
  }
  for (const [to, from] of caught) if (idle(to) && s.worth[to]) start(s, to, from)
}
