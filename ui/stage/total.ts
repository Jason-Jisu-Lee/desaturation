import './total.css'
import { short } from '../../core/rules/short'
import { endless } from './icon'

const CATCH = 200, BEAT = 15

export function total() {
  const el = document.createElement('p'), sum = document.createElement('span'), label = document.createElement('p'), calm = matchMedia('(prefers-reduced-motion: reduce)')
  let real = NaN, shown = 0, from = 0, began = 0, wrote = 0, raf = 0, was = ''
  el.className = 'hue'
  label.className = 'about'
  label.textContent = 'Total Hue'
  label.hidden = true
  sum.onmouseenter = () => label.hidden = false
  sum.onmouseleave = () => label.hidden = true
  el.append(sum)
  const write = (hue: number) => {
    const text = hue === Infinity ? endless : short(shown = hue).replace(/\d/g, '<i>$&</i>')
    if (text !== was) sum.innerHTML = was = text
  }
  const count = () => {
    const now = performance.now(), part = (now - began) / CATCH
    if (part >= 1) return write(real)
    if (now - wrote > BEAT) {
      wrote = now
      write(Math.ceil(from + (real - from) * part))
    }
    if (el.isConnected) raf = requestAnimationFrame(count)
  }
  return {
    el,
    label,
    set(hue: number) {
      const up = hue > real && hue < Infinity && !calm.matches
      real = hue
      cancelAnimationFrame(raf)
      if (!up) return write(hue)
      from = shown
      began = performance.now()
      raf = requestAnimationFrame(count)
    },
  }
}
