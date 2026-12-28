import './seed'
import './keys.css'
import './fill.css'
import './ring.css'
import './blocks.css'
import '../../core/main'
import { wake } from '../../ui/lap/wake'

if (parent !== window) {
  const path = 'M172 2H342V82H2V2H172'
  addEventListener('message', e => {
    document.documentElement.className = 'panel' + e.data.panel
    wake.kind = e.data.start
    if (e.data.replay) wake.again()
  })
  const wait = setInterval(() => {
    const go = [...document.querySelectorAll('button')].find(b => b.textContent === 'Start')
    if (!go) return
    clearInterval(wait)
    go.click()
    for (const row of document.querySelectorAll('.row')) row.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 344 84" width="344" height="84"><path d="${path}" pathLength="96"/><path d="${path}" pathLength="96"/></svg>`)
    parent.postMessage('ready', '*')
  }, 30)
}
