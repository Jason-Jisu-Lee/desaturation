import './panel.css'
import './list.css'
import { buy, deal, topped } from '../../core/rules/buy'
import { found, offered, type Stage } from '../../core/rules/stage'
import { short } from '../../core/rules/short'
import { amount, amounts } from './amount'
import { hider } from './hide'
import { tip } from './tip'

const STEPS = 60, EDGE = 32

export function panel(stage: Stage, glow: boolean, bought: () => void) {
  const el = document.createElement('div'), list = document.createElement('div'), box = tip(stage), pick = amounts(stage, () => update()), hide = hider(stage, () => update())
  const unseen: (() => void)[] = []
  let info = box.hide
  const ends = () => {
    list.classList.toggle('above', list.scrollTop > 8)
    list.classList.toggle('below', list.scrollTop + list.clientHeight < list.scrollHeight - 8)
  }
  el.className = 'rows'
  el.innerHTML = '<h2>Software</h2>'
  el.append(hide.el, list, pick.el)
  new ResizeObserver(ends).observe(list)
  list.className = 'list'
  list.onscroll = () => {
    info()
    ends()
  }
  list.onmouseleave = () => {
    unseen.splice(0).forEach(enter => enter())
    update()
  }
  const updates = offered(stage).map(u => {
    const row = document.createElement('button')
    row.className = u.top ? 'row' : 'row endless'
    row.innerHTML = `<span class="name">${u.name}</span><span class="bar"></span><span class="level"></span>`
    const level = row.querySelector<HTMLElement>('.level')!
    level.style.setProperty('--top', String(u.top ?? 0))
    list.append(row)
    row.onclick = () => {
      if (!buy(stage, u, amount())) return void row.animate([{ translate: '-8px' }, { translate: '8px' }, { translate: '-4px' }, { translate: '0' }], { duration: 160, easing: 'step-end' })
      row.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 240, easing: 'steps(4)' })
      bought()
    }
    row.onmousedown = e => e.preventDefault()
    row.onkeydown = e => {
      if (e.repeat && e.key !== 'Tab') e.preventDefault()
    }
    const tell = () => (info = () => box.show(u, row))()
    row.onfocus = tell
    row.onmouseenter = () => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      tell()
    }
    row.onmouseleave = row.onblur = () => (info = box.hide)()
    const spot = () => {
      const top = row.offsetTop - list.offsetTop
      return Math.min(top - EDGE, Math.max(list.scrollTop, top + row.offsetHeight + 8 - list.clientHeight))
    }
    const enter = () => {
      list.scrollTop = spot()
      row.animate([{ clipPath: 'inset(-8px 50%)', filter: 'brightness(4)' }, { clipPath: 'inset(-8px)', filter: 'brightness(4)', offset: 0.5 }, { clipPath: 'inset(-8px)', filter: 'none' }], { duration: 480, easing: 'steps(8)' })
    }
    const place = () => stage.seen.indexOf(u.id)
    let later = place() < 0
    row.style.order = String(place())
    return () => {
      const n = stage.levels[u.id], own = topped(stage, u), part = own ? 1 : Math.min(1, stage.hue / deal(stage, u, amount()).cost)
      if (later && place() >= 0) {
        later = false
        row.style.order = String(place())
        row.classList.remove('later')
        if (list.matches(':hover') && spot() !== list.scrollTop) unseen.push(enter)
        else enter()
      }
      row.classList.toggle('later', later)
      if (later) row.style.order = '99'
      if (glow && !later) row.classList.toggle('new', !n && u === found(stage))
      row.setAttribute('aria-disabled', String(part < 1 || own))
      row.classList.toggle('own', own)
      if (!stage.hide || !list.matches(':hover')) row.classList.toggle('done', own && stage.hide)
      row.classList.toggle('can', !own && part === 1)
      if (!u.top) level.textContent = short(n)
      level.style.setProperty('--n', String(n))
      row.style.setProperty('--p', String(Math.floor(part * STEPS) / STEPS))
    }
  })
  const update = () => {
    pick.update()
    hide.update()
    updates.forEach(update => update())
    ends()
    box.update()
  }
  return { el, tip: box.el, update }
}
