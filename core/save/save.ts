import { newStage, type Stage } from '../rules/stage'

export const KEY = 'desaturation'

const lists = ['first', 'worth', 'laps', 'ticks', 'warm', 'on', 'started', 'far', 'runs'] as const, trim = (list: number[]) => list.map(v => Math.floor(v * 1e3) / 1e3)

export const saved = (): Stage | null => {
  try {
    const old = JSON.parse(localStorage.getItem(KEY)!), fresh = newStage(old.w, old.h, old.first), s = { ...fresh, ...old, levels: { ...fresh.levels, ...old.levels }, perm: { ...fresh.perm, ...old.perm } }
    return lists.every(k => s[k].length === s.w * s.h) && s.hue >= 0 && Array.isArray(s.seen) ? s : null
  } catch {
    return null
  }
}

export const wipe = () => {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}

export const save = (s: Stage) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, from: undefined, laps: trim(s.laps), ticks: trim(s.ticks), warm: trim(s.warm), on: s.on.map(Number), started: s.started.map(Number), hue: Math.min(s.hue, 1e18) }))
  } catch {
    dispatchEvent(new Event('unsaved'))
  }
}
