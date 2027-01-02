import { PLANTED, who } from './who'

const TYPE = 0.032, ERASE = 0.014

export function words() {
  const el = document.createElement('div'), name = document.createElement('p'), line = document.createElement('p')
  let now = -1, began = 0, knew = false, turned = 0, was = ''
  el.className = 'words'
  el.append(name, line)
  return {
    el,
    draw(i: number, at: number, knows: number) {
      if (i < 0) {
        now = -1
        el.classList.remove('on')
        return
      }
      const { name: own, thought } = who(i)
      if (i !== now) {
        now = i
        began = at
        knew = knows > 2
        turned = at
        name.textContent = own
      }
      if (!knew && knows > 0.5) {
        knew = true
        turned = at
      }
      el.classList.add('on')
      const typed = Math.min(thought.length, Math.floor((turned - began) / TYPE)), left = knows > 2 && turned === began ? 0 : Math.max(0, typed - Math.floor((at - turned) / ERASE))
      const text = !knew ? thought.slice(0, Math.floor((at - began) / TYPE)) : left ? thought.slice(0, left) : PLANTED.slice(0, Math.floor((at - turned - Math.min(typed, thought.length) * ERASE) / TYPE))
      if (text !== was) line.textContent = was = text
    },
  }
}
