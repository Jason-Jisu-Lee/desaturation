import '../stage/tip.css'
import { arrow } from '../stage/icon'
import { short } from '../../core/rules/short'
import { parts, type Part } from '../../data/upgrades'
import { full, onSale, priceOf } from '../../core/rules/shop'
import type { Stage } from '../../core/rules/stage'

const SLOTS = 15

export const pixels = (n: number) => `${short(n)} pixel${n === 1 ? '' : 's'}`

export function rack(stage: Stage, buy: (part: Part) => boolean, bought: () => void) {
  const el = document.createElement('section'), tip = document.createElement('div')
  const slots = parts.map(p => {
    const b = document.createElement('button')
    const show = () => {
      if (!onSale(stage).includes(p)) return
      const own = full(stage, p), can = !own && stage.pixels >= priceOf(stage, p), n = stage.perm[p.id], level = p.top === 1 ? '' : `<span>Level ${n}${p.top ? '/' + p.top : ''}</span>`
      const value = p.id === 'base' ? `<p class="value">${n + 1}${arrow}<b>${n + 2}</b> hue</p>` : ''
      tip.innerHTML = `<p>${p.tip}</p>${value}<p class="price"><span class="${can ? 'can' : ''}">${own ? 'Installed' : `Cost: ${pixels(priceOf(stage, p))}`}</span>${level}</p>`
      tip.hidden = false
      tip.style.right = 'auto'
      tip.style.left = b.offsetLeft + b.offsetWidth + 20 + 'px'
      tip.style.top = b.offsetTop + 'px'
    }
    b.onmouseenter = b.onfocus = show
    b.onmouseleave = b.onblur = () => tip.hidden = true
    b.onclick = () => {
      if (full(stage, p) || !onSale(stage).includes(p)) return
      if (!buy(p)) return void b.animate([{ translate: '-8px' }, { translate: '8px' }, { translate: '-4px' }, { translate: '0' }], { duration: 160, easing: 'step-end' })
      draw()
      show()
      b.animate([{ filter: 'brightness(4)' }, { filter: 'none' }], { duration: 400, easing: 'steps(6)' })
      bought()
    }
    return () => {
      const own = full(stage, p), can = !own && stage.pixels >= priceOf(stage, p), open = onSale(stage).includes(p)
      b.className = open ? `slot part${can ? ' can' : ''}${own ? ' own' : ''}` : 'slot'
      b.innerHTML = open ? `<span>${p.name}</span><small>${own ? 'Installed' : pixels(priceOf(stage, p))}</small>` : '?'
      return b
    }
  })
  const draw = () => slots.map(slot => slot())
  el.className = 'shelf'
  el.innerHTML = '<div class="slot">?</div>'.repeat(SLOTS - parts.length)
  el.prepend(...draw())
  tip.className = 'tip'
  tip.hidden = true
  return {
    el,
    tip,
    nudge: () => el.querySelectorAll('.can').forEach(b => b.animate([{ filter: 'brightness(2.5)', translate: '0 -8px' }, { filter: 'none', translate: '0' }], { duration: 320, easing: 'steps(5)' })),
  }
}
