import './panel.css'
import { buy, costOf, topped } from '../../core/rules/buy'
import { found, offered, type Stage } from '../../core/rules/stage'
import { short } from '../../core/rules/short'
import { tip } from './tip'

const STEPS = 60, ROOM = 100

export function panel(stage: Stage, glow: boolean, bought: () => void) {
  const el = document.createElement('div'), list = document.createElement('div'), box = tip(stage)
  const more = () => list.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 8)
  el.className = 'rows'
  el.innerHTML = '<h2>Software</h2>'
  el.append(list)
  el.style.setProperty('--rows', String(offered(stage).length))
  new ResizeObserver(() => el.classList.toggle('tight', el.clientHeight / offered(stage).length < ROOM)).observe(el)
  list.className = 'list'
  list.onscroll = () => {
    box.hide()
    more()
  }
  const updates = offered(stage).map(u => {
    const row = document.createElement('button')
    row.className = u.top ? 'row' : 'row endless'
    row.innerHTML = `<span class="name">${u.name}</span><span class="bar"></span><span class="level"></span>`
    const level = row.querySelector<HTMLElement>('.level')!
    level.style.setProperty('--top', String(u.top ?? 0))
    list.append(row)
    row.onclick = () => {
      if (!buy(stage, u)) return void row.animate([{ translate: '-8px' }, { translate: '8px' }, { translate: '-4px' }, { translate: '0' }], { duration: 160, easing: 'step-end' })
      row.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 240, easing: 'steps(4)' })
      bought()
    }
    row.onmousedown = e => e.preventDefault()
    row.onkeydown = e => {
      if (e.repeat && e.key !== 'Tab') e.preventDefault()
    }
    row.onfocus = () => box.show(u, row)
    row.onmouseenter = () => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      box.show(u, row)
    }
    row.onmouseleave = row.onblur = box.hide
    const place = () => stage.seen.indexOf(u.id)
    let later = place() < 0
    row.style.order = String(place())
    return () => {
      const n = stage.levels[u.id], own = topped(stage, u), part = own ? 1 : Math.min(1, stage.hue / costOf(stage, u))
      if (later && place() >= 0) {
        later = false
        row.style.order = String(place())
        row.classList.remove('later')
        list.scrollTop = list.scrollHeight
        row.animate([{ clipPath: 'inset(-8px 50%)', filter: 'brightness(4)' }, { clipPath: 'inset(-8px)', filter: 'brightness(4)', offset: 0.5 }, { clipPath: 'inset(-8px)', filter: 'none' }], { duration: 480, easing: 'steps(8)' })
      }
      row.classList.toggle('later', later)
      if (later) row.style.order = '99'
      if (glow && !later) row.classList.toggle('new', !n && u === found(stage))
      row.setAttribute('aria-disabled', String(part < 1 || own))
      row.classList.toggle('own', own)
      row.classList.toggle('can', !own && part === 1)
      if (!u.top) level.textContent = short(n)
      level.style.setProperty('--n', String(n))
      row.style.setProperty('--p', String(Math.floor(part * STEPS) / STEPS))
    }
  })
  return {
    el,
    tip: box.el,
    update() {
      updates.forEach(update => update())
      more()
      box.update()
    },
  }
}
