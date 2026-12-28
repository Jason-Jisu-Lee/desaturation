import './panel.css'
import { upgrades } from '../../data/upgrades'
import { buy, costOf, topped, type Stage } from '../../core/rules/stage'
import { tip } from './tip'

const STEPS = 60

export const levelOf = (n: number, top?: number) => top ? `${n}/${top}` : String(n)

export function panel(stage: Stage, bought: () => void) {
  const el = document.createElement('div'), box = tip(stage)
  el.className = 'rows'
  const updates = upgrades.map(u => {
    const row = document.createElement('button')
    row.className = 'row'
    row.innerHTML = `<span class="name">${u.name}</span><span class="bar"></span><span class="level"></span>`
    const level = row.querySelector('.level')!
    el.append(row)
    row.onclick = () => {
      if (!buy(stage, u.id)) return
      row.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 240, easing: 'steps(4)' })
      bought()
    }
    row.onmouseenter = row.onfocus = () => box.show(u, el.offsetTop + row.offsetTop + row.offsetHeight / 2)
    row.onmouseleave = row.onblur = box.hide
    return () => {
      const own = topped(stage, u), n = stage.levels[u.id], part = own ? 1 : Math.min(1, stage.hue / costOf(stage, u))
      row.setAttribute('aria-disabled', String(part < 1 || own))
      row.classList.toggle('own', own)
      row.classList.toggle('can', !own && part === 1)
      row.style.setProperty('--p', String(Math.floor(part * STEPS) / STEPS))
      row.style.setProperty('--n', String(n))
      row.style.setProperty('--top', String(u.top ?? 0))
      level.classList.toggle('endless', !u.top)
      level.textContent = levelOf(n, u.top)
    }
  })
  return {
    el,
    tip: box.el,
    update() {
      updates.forEach(update => update())
      box.update()
    },
  }
}
