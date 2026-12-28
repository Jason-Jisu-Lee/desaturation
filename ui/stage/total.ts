import './total.css'
import { short } from '../../core/rules/short'
import { endless } from './icon'

export function total() {
  const el = document.createElement('p'), sum = document.createElement('span'), label = document.createElement('p')
  el.className = 'hue'
  label.className = 'about'
  label.textContent = 'Total Hue Amount'
  label.hidden = true
  sum.onmouseenter = () => label.hidden = false
  sum.onmouseleave = () => label.hidden = true
  el.append(sum)
  return {
    el,
    label,
    set: (hue: number) => sum.innerHTML = hue === Infinity ? endless : short(hue).replace(/\d/g, '<i>$&</i>'),
  }
}
