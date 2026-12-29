export const GROWTH = 1.8

export type Id = 'speed' | 'spread' | 'auto' | 'hue' | 'sync' | 'buffer' | 'size' | 'reach' | 'count' | 'loss' | 'fade' | 'bonus' | 'bleach'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, growth?: number, first?: number[], from: number, after?: [Id, number], sat?: true, top?: number, unit?: string, word?: string }

export const upgrades: Upgrade[] = [
  { id: 'speed', name: 'Faster Render', tip: 'Pixels render 20% faster', cost: 3, growth: 1.7, first: [2, 4, 7, 12, 21, 37, 66, 117], from: 0, unit: '%', word: 'speed' },
  { id: 'hue', name: 'Hue Amount', tip: 'Removes 100% more hue each time', cost: 10, growth: 2.1, first: [5, 11, 26, 64, 155, 385], from: 0, after: ['speed', 2], word: 'hue' },
  { id: 'auto', name: 'Auto Render', tip: 'Once started, a pixel<br>keeps rendering by itself<br>{gain} hue every {lap}', cost: 20, from: 0, after: ['hue', 2], top: 1 },
  { id: 'buffer', name: 'Buffer', tip: 'Every {every}th render of a pixel<br>removes {times} times the hue', cost: 180, growth: 2.25, from: 0, after: ['speed', 5], top: 16, word: 'renders' },
  { id: 'size', name: 'Buffer Size', tip: 'Each buffered render<br>removes more hue', cost: 200, growth: 2.35, from: 0, after: ['buffer', 1], top: 8, unit: 'x', word: 'hue' },
  { id: 'loss', name: 'Saturation Loss', tip: 'Each render has a chance<br>to remove 1 whole saturation', cost: 150, from: 0, sat: true, top: 20, unit: '%', word: 'chance' },
  { id: 'fade', name: 'Fade', tip: 'The less saturation is left,<br>the more hue each render removes', cost: 300, from: 0, after: ['loss', 2], sat: true, top: 10, unit: '%', word: 'more at 0 saturation' },
  { id: 'bonus', name: 'Color Bonus', tip: 'Each saturation removed<br>gives extra hue', cost: 400, from: 0, after: ['fade', 2], sat: true, top: 10, word: 'hue' },
  { id: 'bleach', name: 'Bleach', tip: 'Each buffered render<br>also removes saturation', cost: 600, growth: 2.25, from: 0, after: ['buffer', 3], sat: true, top: 5, word: 'saturation' },
  { id: 'spread', name: 'Spread Chance', tip: 'Each time a pixel loses hue,<br>it can start one next to it<br>Hue and speed drop {loss}% per pixel traveled', cost: 10, from: 1, after: ['auto', 1], unit: '%', word: 'chance' },
  { id: 'reach', name: 'Spread Reach', tip: 'Hue and speed drop less<br>for every pixel traveled', cost: 100, from: 1, after: ['spread', 3], top: 10, unit: '%', word: 'per pixel' },
  { id: 'count', name: 'Spread Count', tip: 'Starts more pixels at the same time', cost: 500, from: 1, after: ['spread', 5], top: 3, word: 'pixels' },
  { id: 'sync', name: 'V-Sync', tip: 'All pixels lose hue at the same moment', cost: 500, from: 2, after: ['spread', 2], top: 1 },
]

export type PartId = 'base' | 'spread' | 'direct' | 'double'

export type Part = { id: PartId, name: string, tip: string, cost: number, growth?: number, top?: number }

export const parts: Part[] = [
  { id: 'base', name: 'Base Hue', tip: 'Every render removes more hue, on every grid', cost: 1, growth: 2.2 },
  { id: 'spread', name: 'Spread', tip: 'A pixel that loses hue can start one next to it<br>Adds Spread upgrades to the grids', cost: 1, top: 1 },
  { id: 'direct', name: 'Hardware Acceleration', tip: 'Turns off the beam on every grid<br>Hue is removed at 500% speed', cost: 1, top: 1 },
  { id: 'double', name: 'Double Render', tip: '5% more chance to remove double hue', cost: 5, top: 10 },
]
