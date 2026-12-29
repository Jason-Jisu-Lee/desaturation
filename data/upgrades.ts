export const GROWTH = 1.8

export type Id = 'speed' | 'spread' | 'auto' | 'hue' | 'sync'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, from: number, top?: number, unit?: string, word?: string }

export const upgrades: Upgrade[] = [
  { id: 'speed', name: 'Faster Render', tip: 'Pixels render 20% faster', cost: 3, from: 0, unit: '%', word: 'speed' },
  { id: 'hue', name: 'Hue Amount', tip: 'Removes 100% more hue each time', cost: 10, from: 0, top: 25, word: 'hue' },
  { id: 'auto', name: 'Auto Render', tip: 'Once started, a pixel<br>keeps rendering by itself<br>{gain} hue every {lap}', cost: 50, from: 0, top: 1 },
  { id: 'spread', name: 'Spread', tip: 'Each time a pixel loses hue, it can start one next to it<br>Hue and speed drop 20% per pixel traveled', cost: 10, from: 1, unit: '%', word: 'chance' },
  { id: 'sync', name: 'V-Sync', tip: 'All pixels lose hue at the same moment', cost: 500, from: 2, top: 1 },
]

export type PartId = 'direct' | 'double' | 'limit'

export type Part = { id: PartId, name: string, tip: string, cost: number, top: number }

export const parts: Part[] = [
  { id: 'direct', name: 'Hardware Acceleration', tip: 'Turns off the beam on every grid<br>Hue is removed at 500% speed', cost: 1, top: 1 },
  { id: 'double', name: 'Double Render', tip: '5% more chance to remove double hue', cost: 5, top: 10 },
  { id: 'limit', name: 'Higher Limit', tip: 'Raises the limit of Hue Amount from 25 to 35', cost: 25, top: 1 },
]
