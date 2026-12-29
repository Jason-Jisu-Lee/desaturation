import './found.css'

const STAY = 3200

export function discovered(over: HTMLElement, name: string) {
  const el = document.createElement('p')
  el.className = 'found'
  el.innerHTML = `You discovered <b>${name}</b>`
  over.append(el)
  el.animate([{ clipPath: 'inset(50% 0)' }, { clipPath: 'inset(0)' }], { duration: 240, easing: 'steps(6)' })
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: STAY, fill: 'forwards' }).finished.then(() => el.remove(), () => {})
}
