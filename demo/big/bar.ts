export function bar() {
  const nav = document.createElement('nav'), speed = document.createElement('p'), fresh = document.createElement('button')
  return {
    nav,
    row(title: string, names: string[], at: number, pick: (n: number) => void) {
      const line = document.createElement('p')
      line.append(Object.assign(document.createElement('b'), { textContent: title }), ...names.map((textContent, n) => Object.assign(document.createElement('button'), {
        textContent,
        className: n === at ? 'on' : '',
        onclick(e: MouseEvent) {
          for (const b of line.querySelectorAll('button')) b.classList.toggle('on', b === e.currentTarget)
          pick(n)
        },
      })))
      nav.append(line)
    },
    end(over: () => void) {
      fresh.textContent = 'Start over'
      fresh.onclick = over
      speed.className = 'speed'
      nav.append(fresh, speed)
    },
    say: (fps: number) => speed.textContent = `${fps} frames per second`,
  }
}
