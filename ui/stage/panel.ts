import './panel.css'
import { upgrades } from '../../data/upgrades'
import { buy, costOf, topped, type Stage } from '../../core/rules/stage'
import { tip } from './tip'

const STEPS = 60

export const levelOf = (n: number, top?: number) => top ? `${n}/${top}` : String(n)

export function panel(stage: Stage, bought: () => void) {
  const el = document.createElement('div'), box = tip(stage)
  el.className = 'rows'
  const updates = upgrades.map((u, k) => {
    const row = document.createElement('button')
    row.className = 'row'
    row.innerHTML = `<span class="name">${u.name}</span><span class="bar"></span><span class="level"></span>`
    const level = row.querySelector('.level')!
    el.append(row)
    row.onclick = () => {
      if (!buy(stage, u.id)) return void row.animate([{ translate: '-8px' }, { translate: '8px' }, { translate: '-4px' }, { translate: '0' }], { duration: 160, easing: 'step-end' })
      row.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 240, easing: 'steps(4)' })
      bought()
    }
    row.onmousedown = e => e.preventDefault()
    row.onkeydown = e => {
      if (e.repeat && e.key !== 'Tab') e.preventDefault()
    }
    row.onfocus = () => box.show(u, el.offsetTop + row.offsetTop + row.offsetHeight / 2)
    row.onmouseenter = () => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      box.show(u, el.offsetTop + row.offsetTop + row.offsetHeight / 2)
    }
    row.onmouseleave = row.onblur = box.hide
    let later = k >= stage.seen
    return () => {
      const own = topped(stage, u), n = stage.levels[u.id], part = own ? 1 : Math.min(1, stage.hue / costOf(stage, u))
      if (later && k < stage.seen) {
        later = false
        row.animate([{ clipPath: 'inset(-8px 50%)', filter: 'brightness(4)' }, { clipPath: 'inset(-8px)', filter: 'brightness(4)', offset: 0.5 }, { clipPath: 'inset(-8px)', filter: 'none' }], { duration: 480, easing: 'steps(8)' })
      }
      row.classList.toggle('later', later)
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
