import './seed'
import './outline.css'
import './fill.css'
import './raised.css'
import './list.css'
import './tiles.css'
import '../../core/main'

if (parent !== window) {
  addEventListener('message', e => {
    document.documentElement.className = 's' + e.data
  })
  const wait = setInterval(() => {
    const go = [...document.querySelectorAll('button')].find(b => b.textContent === 'Start')
    if (!go) return
    clearInterval(wait)
    go.click()
    parent.postMessage('ready', '*')
  }, 30)
}
