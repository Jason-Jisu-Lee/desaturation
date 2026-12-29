import { KEY, saved } from '../../core/save/save'
import { dev } from './dev'

const LOAD = 'load', root = document.documentElement, store = () => caches.open(KEY), slot = (n: number) => `/slot-${n}`

const screen = () => document.querySelector('.stage.shop') ? 'shop' : document.querySelector('.stage') ? 'grid' : ''

async function write(n: number) {
  let missed = false
  const miss = () => missed = true
  addEventListener('unsaved', miss)
  dispatchEvent(new Event('pagehide'))
  removeEventListener('unsaved', miss)
  if (missed) return 'Failed'
  if (!saved()) return 'Empty'
  return (await store()).put(slot(n), new Response(localStorage.getItem(KEY), { headers: { screen: screen() } })).then(() => 'Saved')
}

async function read(n: number) {
  const found = (await (await store()).match(slot(n)))!
  localStorage.setItem(KEY, await found.text())
  return found.headers.get('screen')!
}

export async function boot() {
  const [asked, on] = JSON.parse(sessionStorage.getItem(LOAD) ?? '[0, false]'), el = dev(on)
  let writing: Promise<unknown> = Promise.resolve(), at: string | undefined
  sessionStorage.removeItem(LOAD)
  const button = (name: string, onclick: (b: HTMLButtonElement) => void) => {
    const b = Object.assign(document.createElement('button'), { className: 'slot-button', textContent: name, onclick: () => onclick(b) })
    el.append(b)
    return b
  }
  const say = (b: HTMLButtonElement, name: string, text: string) => {
    b.textContent = text
    b.classList.add('on')
    setTimeout(() => {
      b.textContent = name
      b.classList.remove('on')
    }, 900)
  }
  const slots = [1, 2, 3]
  slots.forEach(n => button(`Save ${n}`, b => writing = writing.then(() => write(n)).catch(() => 'Failed').then(text => {
    say(b, `Save ${n}`, text)
    if (text === 'Saved') loads[n - 1].disabled = false
  })))
  const loads = slots.map(n => button(`Load ${n}`, async b => {
    b.classList.add('on')
    await writing
    sessionStorage.setItem(LOAD, JSON.stringify([n, root.classList.contains('dev')]))
    location.reload()
  }))
  const full = await store().then(s => Promise.all(slots.map(n => s.match(slot(n))))).catch(() => [])
  loads.forEach((b, i) => b.disabled = !full[i])
  if (asked) at = await read(asked).catch(() => void say(loads[asked - 1], `Load ${asked}`, 'Failed'))
  return at
}
