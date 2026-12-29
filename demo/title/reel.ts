import { css } from './color'
import type { Design } from './show'

export const reel: Design = {
  make: land => {
    const bands = Math.round(land * 1.9) + 1
    return (g, p, tone, unit) => {
      const at = bands * (1 - (1 - p) ** 1.9), first = Math.floor(at), side = 72 * unit, edge = (at - first) * side
      g.fillStyle = css(tone(first / bands))
      g.fillRect(0, 0, side, side)
      g.fillStyle = css(tone((first + 1) / bands))
      g.fillRect(0, 0, side, edge)
    }
  },
}
