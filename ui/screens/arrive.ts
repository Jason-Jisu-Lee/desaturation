import { blocks } from './blocks'
import { journey, parse } from './hues'

const SIDE = 72, FONT = 54, SLOW = 1.5
const LAND = [1.1, 1.65, 1.4, 2.15, 1.9, 2.5, 3.05, 2.75, 3.4, 4, 3.7, 4.6], START = [0.6, 0.86, 0.12, 0.45, 0.72, 0.98, 0.3, 0.58, 0.84, 0.18, 0.5, 0.02]

export function arrive(page: HTMLElement, dark = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const from = performance.now(), word = document.createElement('canvas'), w = word.getContext('2d')!
  let squares = [...page.querySelectorAll<HTMLElement>('h1 span')].map((el, i) => {
    const style = getComputedStyle(el), canvas = document.createElement('canvas'), edge = parseFloat(style.borderTopWidth)
    canvas.style.cssText = `position:absolute;width:${SIDE}px;height:${SIDE}px`
    const square = { canvas, g: canvas.getContext('2d')!, letter: el.textContent!, land: LAND[i], edge, rim: style.borderTopColor, paint: blocks(LAND[i], i), ...journey(parse(style.backgroundColor), parse(style.color), LAND[i] * 0.55 + 0.25, START[i], dark) }
    el.append(canvas)
    return square
  })
  const frame = () => {
    if (!page.isConnected || !squares.length) return
    const t = (performance.now() - from) / 1000 / SLOW, wide = Math.round(squares[0].canvas.getBoundingClientRect().width * devicePixelRatio), unit = wide / SIDE
    squares = squares.filter(s => t < s.land || s.canvas.remove())
    if (word.width !== wide) word.width = word.height = wide
    for (const { canvas, g, letter, land, edge, rim, paint, face, ink } of squares) {
      if (canvas.width !== wide) canvas.width = canvas.height = wide
      const p = t / land
      paint(g, p, face, wide)
      if (edge) {
        g.globalAlpha = Math.max(0, p * 4 - 3)
        g.strokeStyle = rim
        g.lineWidth = edge * unit
        g.strokeRect(edge * unit / 2, edge * unit / 2, wide - edge * unit, wide - edge * unit)
        g.globalAlpha = 1
      }
      w.globalCompositeOperation = 'source-over'
      paint(w, p, ink, wide)
      w.globalCompositeOperation = 'destination-in'
      w.font = `${FONT * unit}px 'Jersey 15'`
      const { width, fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = w.measureText(letter)
      w.fillText(letter, (wide - width) / 2, (wide + up - down) / 2)
      g.drawImage(word, 0, 0)
    }
    requestAnimationFrame(frame)
  }
  frame()
}
