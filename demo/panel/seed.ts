import { newStage } from '../../core/rules/stage'
import { fromRgb } from '../../core/rules/worth'

if (parent !== window) {
  const s = newStage(1, 1, [fromRgb(240, 79, 120)])
  Object.assign(s, { hue: 900, moves: 0, started: [true], left: [7], laps: [0.4] })
  Object.assign(s.levels, { hue: 8, speed: 4, beams: 1 })
  Object.defineProperty(window, 'localStorage', { value: { getItem: () => JSON.stringify(s), setItem() {} } })
}
