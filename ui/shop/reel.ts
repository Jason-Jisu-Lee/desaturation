import { boards } from '../../core/boards/boards'
import { SOFT } from '../look/fade'
import { left, right } from '../stage/icon'

export function reel(reach: number, at: number, pick: (board: number) => void, shut: () => boolean) {
  const el = document.createElement('section'), row = document.createElement('div'), label = document.createElement('p')
  const end = () => document.documentElement.classList.contains('dev') ? boards.length - 1 : Math.min(reach, boards.length - 1)
  const arrow = (icon: string, name: string, by: number) => {
    const b = Object.assign(document.createElement('button'), { className: 'arrow', innerHTML: icon, onclick: () => move(by) })
    b.setAttribute('aria-label', name)
    return b
  }
  const spots = () => new Map([...row.children].filter(b => !(b as HTMLButtonElement).disabled).map(node => {
    const b = node as HTMLElement
    return [b.dataset.n, { b, x: b.offsetLeft + b.offsetWidth / 2, wide: b.offsetWidth, seen: +getComputedStyle(b).opacity }]
  }))
  const move = (by: number) => {
    const to = at + by
    if (to < 0 || to > end()) return
    const was = spots()
    at = to
    draw()
    for (const [n, { b, x, wide, seen }] of spots()) {
      const old = was.get(n) ?? { x: x + by * 128, wide: wide / 2, seen: 0 }
      b.animate({ translate: [`${old.x - x}px`, '0'], scale: [old.wide / wide, 1], opacity: [old.seen, seen] }, { duration: 420, easing: SOFT })
    }
  }
  const card = (n: number) => {
    const b = document.createElement('button')
    b.className = n === at ? 'grid' : 'grid side'
    b.dataset.n = String(n)
    if (n < 0 || n > end()) return Object.assign(b, { disabled: true })
    const { w, h, src } = boards[n], long = Math.max(w, h)
    b.innerHTML = `<img src="${src}" alt="${w} × ${h}" draggable="false" style="width:${w / long * 100}%;height:${h / long * 100}%">`
    b.onclick = () => n === at ? pick(n) : move(n - at)
    return b
  }
  const before = arrow(left, 'Lower grid', -1), after = arrow(right, 'Higher grid', 1)
  const draw = () => {
    at = Math.min(at, end())
    row.replaceChildren(card(at - 1), card(at), card(at + 1))
    label.innerHTML = `<b>${boards[at].name}</b>${boards[at].w} × ${boards[at].h}`
    el.classList.toggle('shut', shut())
    before.classList.toggle('none', at === 0)
    after.classList.toggle('none', at === end())
  }
  el.className = 'reel'
  row.className = 'row-of-grids'
  el.append(before, row, after, label)
  draw()
  return { el, draw }
}
