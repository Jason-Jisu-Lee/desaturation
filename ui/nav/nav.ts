import './nav.css'
import { any, muted, toggle } from '../../audio/music'
import { cross, gear, info, mute, note, pause } from '../stage/icon'
import { track } from '../track/track'
import { settings } from './settings'

export type Exits = { shop: () => void, menu: () => void, reset: () => void }

export function nav(menu: () => void, reset: () => void, leave: () => void) {
  const el = document.createElement('nav')
  const button = (name: string, icon: string, onclick: () => void = () => {}) => {
    const b = Object.assign(document.createElement('button'), { className: name.toLowerCase(), innerHTML: icon, onclick })
    b.setAttribute('aria-label', name)
    el.append(b)
    return b
  }
  el.className = 'corner'
  if (any) el.append(track())
  const sound = button('Sound', muted() ? mute : note, () => {
    if (!any) return
    toggle()
    sound.innerHTML = muted() ? mute : note
  })
  button('Info', info)
  button('Pause', pause)
  button('Settings', gear, () => settings(el.parentElement!, menu, reset))
  button('Leave', cross, leave)
  return el
}
