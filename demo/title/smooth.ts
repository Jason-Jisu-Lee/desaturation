import { css } from './color'
import type { Design } from './show'

export const smooth: Design = {
  make: () => (g, p, tone, unit) => {
    g.fillStyle = css(tone(1 - (1 - p) ** 1.6))
    g.fillRect(0, 0, 72 * unit, 72 * unit)
  },
}
