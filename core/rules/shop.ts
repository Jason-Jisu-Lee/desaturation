import { GROWTH, parts, type Part } from '../../data/upgrades.ts'
import type { Kept } from './stage.ts'

export const must = (s: Kept) => parts.find(p => p.need && s.reach >= p.need && !s.perm[p.id])

export const onSale = (s: Kept) => parts.slice(0, !s.perm.base ? 1 : !s.perm.spread ? 2 : s.perm.direct ? parts.length : 3)

export const priceOf = (s: Kept, p: Part) => Math.round(p.cost * (p.growth ?? GROWTH) ** s.perm[p.id])

export const full = (s: Kept, p: Part) => s.perm[p.id] === p.top

export const can = (s: Kept, p: Part) => !full(s, p) && s.pixels >= priceOf(s, p) && onSale(s).includes(p) && (must(s) ?? p) === p

export function install(s: Kept, p: Part) {
  if (!can(s, p)) return false
  s.pixels -= priceOf(s, p)
  s.perm[p.id]++
  return true
}
