import './tip.css'
import type { Upgrade } from '../../data/upgrades'
import { short } from '../../core/rules/short'
import { costOf, effectOf, topped, type Stage } from '../../core/rules/stage'
import { levelOf } from './panel'

export function tip(stage: Stage) {
  const el = document.createElement('div')
  let on: Upgrade | null = null
  el.className = 'tip'
  el.hidden = true
  const update = () => {
    if (!on) return
    const { id, tip, top, unit = '' } = on, own = topped(stage, on), now = effectOf(stage, id), cost = costOf(stage, on)
    const value = top === 1 ? '' : `<dt>Now:</dt><dd>${short(now)}${unit}${own ? '' : `<b>+${short(effectOf(stage, id, 1) - now)}${unit}</b>`}</dd>`
    el.innerHTML = `<p>${tip}<span>${levelOf(stage.levels[id], top)}</span></p><dl>${value}<dt>Cost:</dt><dd class="${!own && stage.hue >= cost ? '' : 'far'}">${own ? 'Max' : short(cost)}</dd></dl>`
  }
  return {
    el,
    update,
    show(u: Upgrade, middle: number) {
      on = u
      update()
      el.hidden = false
      el.style.top = 2 * Math.round((middle - el.offsetHeight / 2) / 2) + 'px'
    },
    hide() {
      on = null
      el.hidden = true
    },
  }
}
