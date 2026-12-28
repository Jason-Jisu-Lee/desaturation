import './panel.css'
import { upgrades } from '../../data/upgrades'
import { buy, costOf, topped, type Stage } from '../../core/rules/stage'
import { short } from '../../core/rules/short'

const STEPS = 12

export function panel(stage: Stage, bought: () => void) {
  const el = document.createElement('div'), tip = document.createElement('p')
  el.className = 'rows'
  tip.className = 'tip'
  tip.hidden = true
  const updates = upgrades.map(u => {
    const row = document.createElement('button')
    row.className = 'row'
    row.innerHTML = `<span class="name">${u.name}<i></i></span><span class="cost"></span>`
    const [level, cost] = [row.querySelector('i')!, row.querySelector('.cost')!]
    el.append(row)
    row.onclick = () => {
      if (!buy(stage, u.id)) return
      row.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 240, easing: 'steps(4)' })
      bought()
    }
    row.onmouseenter = row.onfocus = () => {
      tip.textContent = u.tip
      tip.hidden = false
      tip.style.top = Math.round((el.offsetTop + row.offsetTop + row.offsetHeight / 2) / 4) * 4 + 'px'
    }
    row.onmouseleave = row.onblur = () => tip.hidden = true
    return () => {
      const top = topped(stage, u), price = costOf(stage, u), part = top ? 1 : Math.min(1, stage.hue / price)
      row.setAttribute('aria-disabled', String(part < 1 || top))
      row.classList.toggle('own', top)
      row.classList.toggle('can', !top && part === 1)
      row.style.setProperty('--p', String(Math.floor(part * STEPS) / STEPS))
      level.textContent = stage.levels[u.id] && u.top !== 1 ? String(stage.levels[u.id]) : ''
      cost.textContent = top ? '' : short(price)
    }
  })
  return { el, tip, update: () => updates.forEach(update => update()) }
}
