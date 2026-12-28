import './tip.css'
import type { Upgrade } from '../../data/upgrades'
import { short } from '../../core/rules/short'
import { arrow } from './icon'
import { costOf, effectOf, topped, type Stage } from '../../core/rules/stage'

export function tip(stage: Stage) {
  const el = document.createElement('div')
  let on: Upgrade | null = null, was = ''
  el.className = 'tip'
  el.hidden = true
  const update = () => {
    if (!on) return
    const { id, tip, top, unit = '', word } = on, own = topped(stage, on), level = stage.levels[id], cost = costOf(stage, on)
    const at = (more: number) => short(+effectOf(stage, id, more).toFixed(2)) + unit
    const value = word ? `<p class="value">${at(0)}${own ? '' : `${arrow}<b>${at(1)}</b>`} ${word}</p>` : ''
    const text = `<p>${tip}</p>${value}<p class="price"><span class="${!own && stage.hue >= cost ? 'can' : ''}">${own ? 'Max level' : `Cost: ${short(cost)} hue`}</span><span>Level ${level}${top ? '/' + top : ''}</span></p>`
    if (text !== was) el.innerHTML = was = text
  }
  return {
    el,
    update,
    show(u: Upgrade, row: HTMLElement) {
      on = u
      update()
      el.hidden = false
      if (el.closest('.dock')) el.style.left = Math.min(row.offsetLeft - 2, el.parentElement!.offsetWidth - el.offsetWidth - 8) + 'px'
      else el.style.top = 2 * Math.round((row.parentElement!.offsetTop + row.offsetTop + (row.offsetHeight - el.offsetHeight) / 2) / 2) + 'px'
    },
    hide() {
      on = null
      el.hidden = true
    },
  }
}
