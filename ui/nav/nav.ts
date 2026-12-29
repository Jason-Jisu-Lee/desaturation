import './nav.css'
import { cross, gear, info, note, pause } from '../stage/icon'
import { settings } from './settings'

export type Exits = { shop: () => void, menu: () => void, reset: () => void }

export function nav(menu: () => void, reset: () => void, leave: () => void) {
  const el = document.createElement('nav')
  const button = (name: string, icon: string, onclick: () => void = () => {}) => {
    const b = Object.assign(document.createElement('button'), { className: name.toLowerCase(), innerHTML: icon, onclick })
    b.setAttribute('aria-label', name)
    el.append(b)
  }
  el.className = 'corner'
  button('Sound', note)
  button('Info', info)
  button('Pause', pause)
  button('Settings', gear, () => settings(el.parentElement!, menu, reset))
  button('Leave', cross, leave)
  return el
}
