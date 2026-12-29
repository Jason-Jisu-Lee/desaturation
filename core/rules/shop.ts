import { GROWTH, parts, type Part } from '../../data/upgrades.ts'
import type { Kept } from './stage.ts'

export const must = (s: Kept) => !s.perm.base || !s.perm.spread

export const onSale = (s: Kept) => parts.slice(0, must(s) ? 2 : s.perm.direct ? parts.length : 3)

export const priceOf = (s: Kept, p: Part) => Math.round(p.cost * (p.growth ?? GROWTH) ** s.perm[p.id])

export const full = (s: Kept, p: Part) => s.perm[p.id] === p.top

export function install(s: Kept, p: Part) {
  const cost = priceOf(s, p)
  if (full(s, p) || s.pixels < cost || !onSale(s).includes(p)) return false
  s.pixels -= cost
  s.perm[p.id]++
  return true
}
