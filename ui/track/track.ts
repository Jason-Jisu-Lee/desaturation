import './track.css'
import { levels, song } from '../../audio/music'

const TALL = 20, LOW = 3

export function track() {
  const el = document.createElement('p'), still = matchMedia('(prefers-reduced-motion: reduce)')
  el.className = 'track'
  el.innerHTML = '<i></i><i></i><i></i><i></i><span></span>'
  const bars = [...el.querySelectorAll('i')], name = el.querySelector('span')!
  const frame = () => {
    if (!el.isConnected) return
    if (name.textContent !== song()) name.textContent = song()
    el.hidden = !song()
    if (!still.matches) levels().forEach((v, i) => bars[i].style.scale = `1 ${Math.round(LOW + v * (TALL - LOW)) / TALL}`)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return el
}
