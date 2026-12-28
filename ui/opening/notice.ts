const FLY = 0.55

export function notice(host: HTMLElement, scale: () => number, confirmed: () => void) {
  const el = document.createElement('div'), me = document.createElement('i'), button = Object.assign(document.createElement('button'), { textContent: 'Confirm' })
  el.className = 'notice'
  el.append(me, Object.assign(document.createElement('p'), { textContent: 'Pixel shader successfully installed' }), button)
  host.append(el)
  el.animate([{ clipPath: 'inset(50% -4px)' }, { clipPath: 'inset(-4px)' }], { duration: 300, delay: 700, easing: 'steps(8)', fill: 'backwards' })
  el.animate([{ filter: 'brightness(2.4)' }, { filter: 'none' }], { duration: 300, delay: 1000, easing: 'steps(3)' })
  button.onclick = () => {
    const from = me.getBoundingClientRect(), box = host.getBoundingClientRect(), k = scale(), at = [from.x - box.x + from.width / 2, from.y - box.y + from.height / 2].map(v => v / k)
    button.disabled = true
    host.append(me)
    me.className = 'me'
    me.animate([{ left: at[0] + 'px', top: at[1] + 'px' }, { left: '50%', top: '50%' }], { duration: FLY * 1000, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' }).finished.then(() => {
      me.remove()
      confirmed()
    }, () => {})
    el.animate([{ clipPath: 'inset(-4px)' }, { clipPath: 'inset(50% -4px)' }], { duration: 240, easing: 'steps(8)', fill: 'forwards' }).finished.then(() => el.remove(), () => {})
  }
  button.focus({ preventScroll: true })
}
