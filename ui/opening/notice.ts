export function notice(host: HTMLElement, confirmed: () => void) {
  const el = document.createElement('div'), button = Object.assign(document.createElement('button'), { textContent: 'Confirm' })
  el.className = 'notice'
  el.append(Object.assign(document.createElement('p'), { textContent: 'Pixel shader successfully installed' }), button)
  host.append(el)
  el.animate([{ clipPath: 'inset(50% -4px)' }, { clipPath: 'inset(-4px)' }], { duration: 300, delay: 700, easing: 'steps(8)', fill: 'backwards' })
  el.animate([{ filter: 'brightness(2.4)' }, { filter: 'none' }], { duration: 300, delay: 1000, easing: 'steps(3)' })
  button.onclick = () => {
    button.disabled = true
    el.animate([{ clipPath: 'inset(-4px)' }, { clipPath: 'inset(50% -4px)' }], { duration: 240, easing: 'steps(8)', fill: 'forwards' }).finished.then(() => {
      el.remove()
      confirmed()
    }, () => {})
  }
  button.focus({ preventScroll: true })
}
