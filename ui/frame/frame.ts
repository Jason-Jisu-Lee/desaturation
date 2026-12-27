import '../look/look.css'
import './frame.css'

const W = 1280, H = 720

export function frame() {
  const el = document.createElement('div'), root = document.documentElement.style
  el.className = 'frame'
  const fit = () => {
    const d = devicePixelRatio, s = Math.min(innerWidth / W, innerHeight / H), snap = (n: number) => Math.round(n * d) / d
    el.style.transform = `translate(${snap((innerWidth - W * s) / 2)}px, ${snap((innerHeight - H * s) / 2)}px) scale(${s})`
    root.setProperty('--line', `${Math.max(1 / d, snap(s))}px`)
    root.setProperty('--gap', `${snap(4 * s)}px`)
  }
  addEventListener('resize', fit)
  fit()
  document.body.append(el)
  return el
}
