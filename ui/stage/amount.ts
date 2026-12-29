import './amount.css'
import type { Stage } from '../../core/rules/stage'

const AMOUNTS = [1, 5, 10, 100, Infinity], USEFUL = 5

let now = 1

export const amount = () => now

export function amounts(stage: Stage, changed: () => void) {
  const el = document.createElement('div')
  const buttons = AMOUNTS.map(n => {
    const b = document.createElement('button')
    b.textContent = n === Infinity ? 'Max' : 'x' + n
    b.onmousedown = e => e.preventDefault()
    b.onclick = () => {
      now = n
      mark()
      changed()
    }
    el.append(b)
    return b
  })
  const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(AMOUNTS[i] === now)))
  el.className = 'amounts'
  mark()
  return {
    el,
    update() {
      const ready = stage.reach > 0 || Object.values(stage.levels).reduce((sum, n) => sum + n) >= USEFUL
      if (!ready) now = 1
      el.classList.toggle('ready', ready)
    },
  }
}
