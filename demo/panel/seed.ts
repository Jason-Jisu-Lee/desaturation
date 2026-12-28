import { newStage } from '../../core/rules/stage'
import { fromRgb } from '../../core/rules/worth'

declare const BUILD: string

if (parent !== window) {
  const s = JSON.stringify({ ...newStage(1, 1, [fromRgb(240, 79, 120)]), hue: 120 })
  Object.defineProperty(window, 'localStorage', { value: { getItem: () => s, setItem() {} } })
} else if (localStorage.getItem('build') !== BUILD) {
  localStorage.removeItem('desaturation')
  localStorage.setItem('build', BUILD)
}
