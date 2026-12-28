import type { Look } from '../../data/colors'
import { short } from '../../core/rules/short'
import { LAND, ease, even, type Spark } from './spark'

const EDGE = [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2], [0, 4], [2, 4], [-2, 4]]

export function numbers(look: Look) {
  const made = new Map<string, HTMLCanvasElement>()
  const make = (text: string, size: number) => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d')!, font = `${size}px "Jersey 10"`, base = even(size * 0.8)
    g.font = font
    cv.width = Math.ceil(g.measureText(text).width) + 4
    cv.height = size
    g.font = font
    g.fillStyle = look.bg
    for (const [i, j] of EDGE) g.fillText(text, 2 + i, base + j)
    g.fillStyle = look.text
    g.fillText(text, 2, base)
    return cv
  }
  return (g: CanvasRenderingContext2D, p: Spark, age: number, x: number, y: number, cell: number) => {
    const size = p.big ? 56 : 37.3333, text = '-' + short(p.hue), key = text + size, k = age / LAND
    if (made.size > 200) made.clear()
    if (!made.has(key)) made.set(key, make(text, size))
    const cv = made.get(key)!
    g.globalAlpha = k < 0.7 ? 1 : k < 0.85 ? 0.6 : 0.3
    g.drawImage(cv, even(x - cv.width / 2 + p.lane * (cv.width + 8)), even(y + cell * (0.6 - 0.2 * ease(Math.min(1, k * 2))) - size * 0.5))
    g.globalAlpha = 1
  }
}
