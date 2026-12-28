import './seed'
import './level.css'
import '../../core/main'

if (parent !== window) {
  addEventListener('message', e => {
    document.documentElement.className = 'level' + e.data
  })
  const wait = setInterval(() => {
    const go = [...document.querySelectorAll('button')].find(b => b.textContent === 'Start')
    if (!go) return
    clearInterval(wait)
    go.click()
    parent.postMessage('ready', '*')
  }, 30)
}
