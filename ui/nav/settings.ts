import { cross } from '../stage/icon'

export function settings(over: HTMLElement, menu: () => void, reset: () => void) {
  const el = document.createElement('div')
  el.className = 'options'
  el.innerHTML = `<div role="dialog" aria-label="Settings"><button class="leave" aria-label="Close">${cross}</button><button class="choice">Main menu</button><button class="choice">Hard reset</button></div>`
  const [shut, home, wipe] = el.querySelectorAll('button')
  const close = () => {
    removeEventListener('keydown', key)
    el.remove()
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close()
  }
  const calm = () => {
    wipe.textContent = 'Hard reset'
    wipe.classList.remove('sure')
  }
  el.onclick = e => {
    if (e.target === el) close()
  }
  shut.onclick = close
  home.onclick = () => {
    close()
    menu()
  }
  wipe.onclick = () => {
    if (wipe.classList.contains('sure')) {
      close()
      return reset()
    }
    wipe.textContent = 'Erase everything?'
    wipe.classList.add('sure')
  }
  wipe.onmouseleave = wipe.onblur = calm
  addEventListener('keydown', key)
  over.append(el)
  home.focus()
}
