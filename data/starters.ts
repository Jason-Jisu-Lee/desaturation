import type { Color } from '../core/rules/worth.ts'

export type Starter = { name: string, w: number, h: number, colors: Color[] }

export const starters: Starter[] = [
  { name: 'Functionality Test I', w: 1, h: 1, colors: [[255, 70, 35]] },
  { name: 'Functionality Test II', w: 1, h: 1, colors: [[140, 60, 10]] },
  { name: 'Calibration', w: 4, h: 4, colors: Array.from({ length: 16 }, (_, i) => [i * 16 + 8, 60, 20]) },
]
