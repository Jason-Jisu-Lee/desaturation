import './tip.css'
import type { Upgrade } from '../../data/upgrades'
import { short } from '../../core/rules/short'
import { arrow } from './icon'
import { deal, topped } from '../../core/rules/buy'
import { effectOf, stats, type Stage } from '../../core/rules/stage'
import { amount } from './amount'

export function tip(stage: Stage) {
  const el = document.createElement('div')
  let on: Upgrade | null = null, was = ''
  el.className = 'tip'
  el.hidden = true
  const update = () => {
    if (!on) return
    const { id, tip, unit = '', word } = on, { top } = on, own = topped(stage, on), level = stage.levels[id], { n, cost } = deal(stage, on, amount())
    const at = (more: number) => short(+effectOf(stage, id, more).toFixed(2)) + unit
    const value = word && Number.isFinite(effectOf(stage, id)) ? `<p class="value">${at(0)}${own ? '' : `${arrow}<b>${at(n)}</b>`} ${word}</p>` : ''
    const now = stats(stage), lap = +now.lap.toPrecision(2), about = tip.replace('{gain}', short(now.gain)).replace('{lap}', `${lap} second${lap === 1 ? '' : 's'}`).replace('{every}', String(effectOf(stage, 'buffer', level ? 0 : 1))).replace('{times}', String(now.size)).replace('{loss}', String(effectOf(stage, 'reach')))
    const text = `<p>${about}</p>${value}<p class="price"><span class="${!own && stage.hue >= cost ? 'can' : ''}">${own ? 'Max level' : `Cost: ${short(cost)} hue`}</span><span>Level ${level}${n > 1 && !own ? arrow + (level + n) : ''}${top ? '/' + top : ''}</span></p>`
    if (text !== was) el.innerHTML = was = text
  }
  return {
    el,
    update,
    show(u: Upgrade, row: HTMLElement) {
      on = u
      update()
      el.hidden = false
      const middle = row.closest<HTMLElement>('.rows')!.offsetTop + row.offsetTop - row.parentElement!.scrollTop + (row.offsetHeight - el.offsetHeight) / 2
      el.style.top = 2 * Math.round(Math.min(middle, el.parentElement!.offsetHeight - el.offsetHeight - 8) / 2) + 'px'
    },
    hide() {
      on = null
      el.hidden = true
    },
  }
}
