import type { Stage } from '../rules/stage'

const KEY = 'desaturation'

export const saved = (): Stage | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY)!)
  } catch {
    return null
  }
}

export const save = (s: Stage, flying: number) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, hue: s.hue + flying }))
  } catch {}
}
