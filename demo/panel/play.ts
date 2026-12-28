import './seed'
import './outline.css'
import './fill.css'
import './raised.css'
import './list.css'
import './tiles.css'
import '../../core/main'
import { looks } from '../../data/colors'
import { dev } from '../../ui/dev/dev'

dev()

if (parent !== window) {
  addEventListener('message', e => {
    const { classList } = document.documentElement
    classList.remove('s1', 's2', 's3', 's4', 's5')
    classList.add('s' + e.data.panel)
    looks.midnight.beam = e.data.beam - 1
  })
  const wait = setInterval(() => {
    const go = [...document.querySelectorAll('button')].find(b => b.textContent === 'Start')
    if (!go) return
    clearInterval(wait)
    go.click()
    parent.postMessage('ready', '*')
  }, 30)
}
