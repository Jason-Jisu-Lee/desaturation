import { GROWTH, parts, type Part } from '../../data/upgrades.ts'
import type { Kept } from './stage.ts'

export const onSale = (s: Kept) => s.perm.direct ? parts : parts.slice(0, 1)

export const priceOf = (s: Kept, p: Part) => Math.round(p.cost * GROWTH ** s.perm[p.id])

export const full = (s: Kept, p: Part) => s.perm[p.id] >= p.top

export function install(s: Kept, p: Part) {
  const cost = priceOf(s, p)
  if (full(s, p) || s.pixels < cost || !onSale(s).includes(p)) return false
  s.pixels -= cost
  s.perm[p.id]++
  return true
}
