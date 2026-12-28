import './tip.css'
import type { Upgrade } from '../../data/upgrades'
import { short } from '../../core/rules/short'
import { costOf, effectOf, topped, type Stage } from '../../core/rules/stage'
import { levelOf } from './panel'

export function tip(stage: Stage) {
  const el = document.createElement('div')
  let on: Upgrade | null = null, was = ''
  el.className = 'tip'
  el.hidden = true
  const update = () => {
    if (!on) return
    const { id, tip, top, unit = '', step } = on, own = topped(stage, on), now = effectOf(stage, id), cost = costOf(stage, on)
    const add = step ?? short(effectOf(stage, id, 1) - now) + unit, value = top === 1 ? '' : `<p>${step ? +now.toFixed(2) : short(now)}${unit}${own ? '' : `<b>+${add}</b>`}</p>`
    const text = `<p>${tip}<span>${levelOf(stage.levels[id], top)}</span></p>${value}<p class="${!own && stage.hue >= cost ? '' : 'far'}">${own ? 'Max' : short(cost)}</p>`
    if (text !== was) el.innerHTML = was = text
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
