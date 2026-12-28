import type { Look } from '../../data/colors'

export function paint(el: HTMLElement, look: Look) {
  for (const k of ['bg', 'text', 'dim', 'off', 'line', 'accent'] as const) el.style.setProperty('--' + k, look[k])
  el.style.setProperty('--panel', look.bg + 'e0')
}
