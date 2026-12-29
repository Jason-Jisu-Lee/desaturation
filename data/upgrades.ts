export type Id = 'hue' | 'speed' | 'auto' | 'spread' | 'sync'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, growth: number, from: number, top?: number, unit?: string, word?: string }

export const upgrades: Upgrade[] = [
  { id: 'hue', name: 'Remove Hue', tip: 'A click removes 100% more hue', cost: 30, growth: 1.07, from: 0, word: 'hue per click' },
  { id: 'spread', name: 'Spread', tip: 'Each time a pixel loses hue, it can start one next to it', cost: 100, growth: 1.25, from: 1, unit: '%', word: 'chance' },
  { id: 'speed', name: 'Overclock', tip: 'The beam runs 10% faster', cost: 200, growth: 1.8, from: 0, top: 10, unit: '%', word: 'speed' },
  { id: 'auto', name: 'Auto Click', tip: 'Every pixel you started clicks itself again', cost: 4000, growth: 1, from: 0, top: 1 },
  { id: 'sync', name: 'V-Sync', tip: 'All pixels lose hue at the same moment', cost: 5000, growth: 1, from: 2, top: 1 },
]

export const hardware = { name: 'Hardware Acceleration', tip: 'Turns off the beam on every grid<br>Hue is removed at 500% speed<br>Replaces Overclock', cost: 1 }
