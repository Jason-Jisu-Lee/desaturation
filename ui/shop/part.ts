import '../stage/tip.css'
import { hardware } from '../../data/upgrades'
import type { Stage } from '../../core/rules/stage'

export function part(stage: Stage, buy: () => boolean, bought: () => void) {
  const el = document.createElement('button'), tip = document.createElement('div'), { name, cost } = hardware, price = `${cost} pixel${cost === 1 ? '' : 's'}`
  const draw = () => {
    const can = !stage.direct && stage.pixels >= cost
    el.className = `slot part${can ? ' can' : ''}${stage.direct ? ' own' : ''}`
    el.innerHTML = `<span>${name}</span><small>${stage.direct ? 'Installed' : price}</small>`
    tip.innerHTML = `<p>${hardware.tip}</p><p class="price"><span class="${can ? 'can' : ''}">${stage.direct ? 'Installed' : `Cost: ${price}`}</span></p>`
  }
  tip.className = 'tip'
  tip.hidden = true
  el.onmouseenter = el.onfocus = () => {
    tip.hidden = false
    tip.style.right = 'auto'
    tip.style.left = el.offsetLeft + el.offsetWidth + 20 + 'px'
    tip.style.top = el.offsetTop + 'px'
  }
  el.onmouseleave = el.onblur = () => tip.hidden = true
  el.onclick = () => {
    if (stage.direct) return
    if (!buy()) return void el.animate([{ translate: '-8px' }, { translate: '8px' }, { translate: '-4px' }, { translate: '0' }], { duration: 160, easing: 'step-end' })
    draw()
    el.animate([{ filter: 'brightness(4)' }, { filter: 'none' }], { duration: 400, easing: 'steps(6)' })
    bought()
  }
  draw()
  return { el, tip }
}
