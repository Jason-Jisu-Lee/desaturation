import type { Color } from '../core/rules/worth.ts'

export type Starter = { name: string, w: number, h: number, colors: Color[] }

const a: Color = [165, 80, 8], b: Color = [215, 75, 14], c: Color = [130, 80, 12], d: Color = [28, 90, 18]

export const starters: Starter[] = [
  { name: 'Functionality Test I', w: 1, h: 1, colors: [[255, 70, 35]] },
  { name: 'Functionality Test II', w: 1, h: 1, colors: [[140, 60, 10]] },
  { name: 'Calibration', w: 4, h: 4, colors: [a, b, c, a, c, d, d, b, b, d, d, c, a, c, b, a] },
]
