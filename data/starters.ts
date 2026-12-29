import type { Color } from '../core/rules/worth.ts'

export type Starter = { name: string, w: number, h: number, colors: Color[], sat?: number }

export const starters: Starter[] = [
  { name: 'Functionality Test I', w: 1, h: 1, colors: [[255, 70, 35]], sat: 2 },
  { name: 'Functionality Test II', w: 1, h: 2, colors: [[140, 60, 45], [30, 60, 45]] },
  { name: 'Calibration', w: 2, h: 2, colors: [[250, 60, 20], [40, 60, 20], [100, 60, 20], [165, 60, 20]] },
]
