import type { Upgrade } from '../../data/upgrades.ts'
import { align } from './run.ts'
import { found, offered, type Stage } from './stage.ts'

const OPENS = 2

export const costOf = (s: Stage, u: Upgrade) => Math.round(u.cost * u.growth ** s.levels[u.id])

export const topOf = (s: Stage, u: Upgrade) => u.top && u.top + (u.id === 'hue' ? s.perm.limit * 10 : 0)

export const topped = (s: Stage, u: Upgrade) => s.levels[u.id] === topOf(s, u)

export function buy(s: Stage, u: Upgrade) {
  const cost = costOf(s, u)
  if (topped(s, u) || !(s.hue >= cost)) return false
  s.hue -= cost
  s.levels[u.id]++
  if (u.id === 'auto' || u.id === 'sync') s.ticks.forEach((_, i) => align(s, i))
  return true
}

export function reveal(s: Stage) {
  const list = offered(s), more = list[s.seen], last = list[s.seen - 1]
  if (!more) return false
  const before = list.find(u => u.id === more.after) ?? (last === found(s) ? list[0] : last)
  if (s.levels[before.id] < Math.min(OPENS, before.top ?? OPENS)) return false
  s.seen++
  return true
}
