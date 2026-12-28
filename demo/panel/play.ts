import './seed'
import '../../core/main'
import { looks } from '../../data/colors'
import { dev } from '../../ui/dev/dev'

dev()

if (parent !== window) {
  addEventListener('message', e => Object.assign(looks.midnight, e.data))
  const wait = setInterval(() => {
    const go = [...document.querySelectorAll('button')].find(b => b.textContent === 'Start')
    if (!go) return
    clearInterval(wait)
    go.click()
    parent.postMessage('ready', '*')
  }, 30)
}
