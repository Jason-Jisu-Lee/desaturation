import { boards } from '../../core/boards/boards'
import { left, right } from '../stage/icon'

export function reel(reach: number, at: number, pick: (board: number) => void) {
  const el = document.createElement('section'), row = document.createElement('div'), size = document.createElement('p')
  const end = () => document.documentElement.classList.contains('dev') ? boards.length - 1 : Math.min(reach, boards.length - 1)
  const arrow = (icon: string, name: string, by: number) => {
    const b = Object.assign(document.createElement('button'), { className: 'arrow', innerHTML: icon, onclick: () => move(by) })
    b.setAttribute('aria-label', name)
    return b
  }
  const move = (by: number) => {
    const to = at + by
    if (to < 0 || to > end()) return
    at = to
    draw()
    row.animate([{ translate: by * 96 + 'px' }, { translate: '0' }], { duration: 200, easing: 'steps(8)' })
  }
  const card = (n: number) => {
    const b = document.createElement('button')
    b.className = n === at ? 'grid' : 'grid side'
    if (n < 0 || n >= boards.length) return Object.assign(b, { disabled: true })
    if (n > end()) return Object.assign(b, { disabled: true, className: 'grid side locked', innerHTML: '<span>?</span>' })
    const { w, h, src } = boards[n], long = Math.max(w, h)
    b.innerHTML = `<img src="${src}" alt="${w} × ${h}" draggable="false" style="width:${w / long * 100}%;height:${h / long * 100}%">`
    b.onclick = () => n === at ? pick(n) : move(n - at)
    return b
  }
  const before = arrow(left, 'Lower grid', -1), after = arrow(right, 'Higher grid', 1)
  const draw = () => {
    at = Math.min(at, end())
    row.replaceChildren(card(at - 1), card(at), card(at + 1))
    size.textContent = `${boards[at].w} × ${boards[at].h}`
    before.classList.toggle('none', at === 0)
    after.classList.toggle('none', at === end())
  }
  el.className = 'reel'
  row.className = 'row-of-grids'
  el.append(before, row, after, size)
  draw()
  return { el, draw }
}
