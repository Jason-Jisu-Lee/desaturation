import './dev.css'

export function dev() {
  const el = document.createElement('nav'), root = document.documentElement
  el.className = 'dev-console'
  const buttons = ['Player', 'Dev'].map((name, i) => {
    const b = document.createElement('button')
    b.textContent = name
    b.onclick = () => set(!!i)
    el.append(b)
    return b
  })
  const set = (on: boolean) => {
    root.classList.toggle('dev', on)
    buttons.forEach((b, i) => b.classList.toggle('on', on === !!i))
  }
  set(false)
  document.body.append(el)
}
