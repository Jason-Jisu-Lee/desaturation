import './readout.css'
import { nameOf } from '../../core/rules/name'
import { colorOf, toRgb } from '../../core/rules/worth'
import type { Stage } from '../../core/rules/stage'
import type { Box } from '../board/board'
import { shown } from '../board/face'

const GAP = 20, EDGE = 8, titles = ['Hue', 'Saturation', 'Lightness', 'RGB', 'Hex', 'Color']
const slots = (text: string | number) => String(text).replace(/./g, '<i>$&</i>')

export function readout(stage: Stage) {
  const el = document.createElement('dl'), was: string[] = []
  el.className = 'readout'
  el.hidden = true
  el.innerHTML = titles.map(t => `<dt>${t}:</dt><dd></dd>`).join('')
  const cells = [...el.querySelectorAll('dd')]
  return {
    el,
    draw(i: number, rate: number, { x, y, w, cell }: Box) {
      if (i < 0) {
        if (!el.hidden) el.style.minWidth = ''
        el.hidden = true
        return
      }
      el.hidden = false
      const look = shown(stage, i, rate), rgb = toRgb(look), across = w / cell, left = x + i % across * cell, middle = y + (Math.floor(i / across) + 0.5) * cell
      const rows = [...colorOf(stage.worth[i]).map(slots), rgb.map(v => `<b>${slots(v)}</b>`).join(''), '#' + slots(rgb.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()), nameOf(look)]
      rows.forEach((text, n) => {
        if (was[n] !== text) cells[n].innerHTML = was[n] = text
      })
      const { offsetWidth: W, offsetHeight: H, parentElement } = el, { offsetWidth, offsetHeight } = parentElement!, right = left + cell + GAP
      el.style.minWidth = W + 'px'
      el.style.left = 2 * Math.round((right + W + EDGE <= offsetWidth ? right : Math.max(EDGE, left - GAP - W)) / 2) + 'px'
      el.style.top = 2 * Math.round(Math.min(offsetHeight - H - EDGE, Math.max(EDGE, middle - H / 2)) / 2) + 'px'
    },
  }
}
