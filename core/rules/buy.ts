import { GROWTH, type Upgrade } from '../../data/upgrades.ts'
import { align } from './run.ts'
import { offered, type Stage } from './stage.ts'

export const costOf = (s: Stage, u: Upgrade, more = 0) => u.first?.[s.levels[u.id] + more] ?? Math.round(u.cost * (u.growth ?? GROWTH) ** (s.levels[u.id] + more))

export const topped = (s: Stage, u: Upgrade) => s.levels[u.id] === u.top

export function deal(s: Stage, u: Upgrade, amount = 1) {
  const most = Math.min(amount, (u.top ?? Infinity) - s.levels[u.id])
  let n = 1, cost = costOf(s, u)
  while (n < most) {
    const next = cost + costOf(s, u, n)
    if (amount === Infinity && next > s.hue) break
    cost = next
    n++
  }
  return { n, cost }
}

export function buy(s: Stage, u: Upgrade, amount = 1) {
  const { n, cost } = deal(s, u, amount)
  if (topped(s, u) || !(s.hue >= cost)) return false
  s.hue -= cost
  s.levels[u.id] += n
  if (u.id === 'auto' || u.id === 'sync') s.ticks.forEach((_, i) => align(s, i))
  return true
}

export function reveal(s: Stage) {
  const fresh = offered(s).filter(u => !s.seen.includes(u.id) && (!u.after || s.levels[u.after[0]] >= u.after[1]) && (!u.sat || s.gone[1] > 0))
  s.seen.push(...fresh.map(u => u.id))
  return fresh
}
