import './readout.css'
import { colorOf } from '../../core/rules/worth'
import { deep, type Stage } from '../../core/rules/stage'
import type { Box } from '../board/view'

const GAP = 20, EDGE = 8, titles = ['Hue', 'Saturation', 'Lightness']
const slots = (text: number) => String(text).replace(/\d/g, '<i>$&</i>')

export function readout(stage: Stage) {
  const el = document.createElement('dl'), was: string[] = []
  el.className = 'readout'
  el.hidden = true
  el.innerHTML = titles.map(t => `<dt>${t}:</dt><dd></dd>`).join('')
  const cells = [...el.querySelectorAll('dd')], names = [...el.querySelectorAll('dt')]
  return {
    el,
    draw(i: number, { x, y, w, cell }: Box) {
      if (i < 0) {
        if (!el.hidden) el.style.minWidth = ''
        el.hidden = true
        return
      }
      el.hidden = false
      const across = w / cell, left = x + i % across * cell, middle = y + (Math.floor(i / across) + 0.5) * cell
      colorOf(stage.worth[i]).map(slots).forEach((text, n) => {
        names[n].hidden = cells[n].hidden = n > Math.min(stage.known, deep(stage.board))
        if (was[n] !== text) cells[n].innerHTML = was[n] = text
      })
      const { offsetWidth: W, offsetHeight: H, parentElement } = el, { offsetWidth, offsetHeight } = parentElement!, right = left + cell + GAP
      el.style.minWidth = W + 'px'
      el.style.left = 2 * Math.round((right + W + EDGE <= offsetWidth ? right : Math.max(EDGE, left - GAP - W)) / 2) + 'px'
      el.style.top = 2 * Math.round(Math.min(offsetHeight - H - EDGE, Math.max(EDGE, middle - H / 2)) / 2) + 'px'
    },
  }
}
