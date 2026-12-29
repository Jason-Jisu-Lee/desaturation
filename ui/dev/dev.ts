import './dev.css'

export function dev(on = false) {
  const el = document.createElement('nav'), root = document.documentElement
  el.className = 'dev-console'
  const button = (name: string, onclick: () => void) => {
    const b = Object.assign(document.createElement('button'), { textContent: name, onclick })
    el.append(b)
    return b
  }
  const set = (on: boolean) => {
    root.classList.toggle('dev', on)
    modes.forEach((b, i) => b.classList.toggle('on', on === !!i))
    dispatchEvent(new Event('dev'))
  }
  const modes = ['Player', 'Dev'].map((name, i) => button(name, () => set(!!i)))
  for (const [name, detail] of [['+100 hue', 100], ['+500 hue', 500], ['Infinite hue', Infinity]] as const) button(name, () => dispatchEvent(new CustomEvent('hue', { detail })))
  button('Finish grid', () => dispatchEvent(new Event('finish')))
  set(on)
  document.body.append(el)
  return el
}
