import './hide.css'
import { topped } from '../../core/rules/buy'
import { offered, type Stage } from '../../core/rules/stage'

export function hider(stage: Stage, changed: () => void) {
  const el = document.createElement('button')
  el.className = 'hider'
  el.innerHTML = 'Hide completed<span></span>'
  el.setAttribute('role', 'switch')
  el.onmousedown = e => e.preventDefault()
  el.onclick = () => {
    stage.hide = !stage.hide
    changed()
  }
  return {
    el,
    update() {
      el.setAttribute('aria-checked', String(stage.hide))
      el.classList.toggle('ready', offered(stage).some(u => topped(stage, u)))
    },
  }
}
