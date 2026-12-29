const SOFT = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

export function notice(host: HTMLElement, confirmed: () => void) {
  const el = document.createElement('div'), button = Object.assign(document.createElement('button'), { textContent: 'Confirm' })
  el.className = 'notice'
  el.append(Object.assign(document.createElement('p'), { textContent: 'Pixel shader successfully installed' }), button)
  host.append(el)
  el.animate([{ clipPath: 'inset(50% -4px)', opacity: 0 }, { clipPath: 'inset(-4px)', opacity: 1 }], { duration: 450, delay: 600, easing: SOFT, fill: 'backwards' })
  button.onclick = () => {
    button.disabled = true
    el.animate([{ clipPath: 'inset(-4px)', opacity: 1 }, { clipPath: 'inset(50% -4px)', opacity: 0 }], { duration: 280, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => {
      el.remove()
      confirmed()
    }, () => {})
  }
  button.focus({ preventScroll: true })
}
