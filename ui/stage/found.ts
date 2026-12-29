import './found.css'

function pass(over: HTMLElement, kind: string, html: string, stay: number) {
  const el = document.createElement('p')
  el.className = kind
  el.innerHTML = html
  over.append(el)
  el.animate([{ clipPath: 'inset(50% -4px)' }, { clipPath: 'inset(-4px)' }], { duration: 240, easing: 'steps(6)' })
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: stay, fill: 'forwards' }).finished.then(() => el.remove(), () => {})
}

export const discovered = (over: HTMLElement, name: string) => pass(over, 'found', `You discovered <b>${name}</b>`, 3200)

export const learned = (over: HTMLElement, known: number) => pass(over, 'learned', ['256 hue = 1 saturation', '101 saturation = 1 lightness'][known - 1], 6000)
