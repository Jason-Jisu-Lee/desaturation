import type { Upgrade } from '../../data/upgrades.ts'
import { align, start } from './run.ts'
import { found, offered, type Stage } from './stage.ts'

export const costOf = (s: Stage, u: Upgrade) => Math.round(u.cost * u.growth ** s.levels[u.id])

export const topOf = (s: Stage, u: Upgrade) => u.top && u.top + (u.id === 'hue' ? s.perm.limit * 10 : 0)

export const topped = (s: Stage, u: Upgrade) => s.levels[u.id] === topOf(s, u)

export function buy(s: Stage, u: Upgrade) {
  const cost = costOf(s, u)
  if (topped(s, u) || !(s.hue >= cost)) return false
  s.hue -= cost
  s.levels[u.id]++
  if (u.id === 'auto') s.started.forEach((v, i) => v && !s.on[i] && s.worth[i] && start(s, i, -1))
  if (u.id === 'sync') {
    s.beat = (s.laps[s.on.indexOf(true)] ?? 0) % 1
    s.on.forEach((v, i) => v && align(s, i))
  }
  return true
}

export function reveal(s: Stage) {
  const list = offered(s), more = list[s.seen], before = list[s.seen - 1] === found(s) ? list[0] : list[s.seen - 1]
  if (!more || !s.levels[before.id] || s.hue < more.cost / 2) return false
  s.seen++
  return true
}
