import { firstStage } from '../../core/rules/stage'

declare const BUILD: string

if (parent !== window) {
  const s = JSON.stringify({ ...firstStage(), hue: 500 })
  Object.defineProperty(window, 'localStorage', { value: { getItem: () => s, setItem() {} } })
} else if (localStorage.getItem('build') !== BUILD) {
  localStorage.removeItem('desaturation')
  localStorage.setItem('build', BUILD)
}
