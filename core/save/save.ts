import { newStage, type Stage } from '../rules/stage'

const KEY = 'desaturation', lists = ['first', 'worth', 'laps', 'left', 'warm', 'started'] as const

export const saved = (): Stage | null => {
  try {
    const old = JSON.parse(localStorage.getItem(KEY)!), fresh = newStage(old.w, old.h, old.first), s = { ...fresh, ...old, levels: { ...fresh.levels, ...old.levels } }
    return lists.every(k => s[k].length === s.w * s.h) && s.hue >= 0 ? s : null
  } catch {
    return null
  }
}

export const save = (s: Stage, flying: number) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, hue: Math.min(s.hue + flying, 1e18) }))
  } catch {}
}
