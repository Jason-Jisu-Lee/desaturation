export type Id = 'speed' | 'spread' | 'auto' | 'autoSpeed' | 'autoHue' | 'hue' | 'sync'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, growth: number, from: number, after?: Id, top?: number, unit?: string, word?: string }

export const upgrades: Upgrade[] = [
  { id: 'speed', name: 'Faster Lap', tip: 'A lap is 25% faster', cost: 3, growth: 1.5, from: 0, unit: '%', word: 'speed' },
  { id: 'hue', name: 'Remove Hue', tip: 'A click removes 100% more hue', cost: 10, growth: 1.3, from: 0, top: 25, word: 'hue per click' },
  { id: 'auto', name: 'Auto Shader', tip: 'Works by itself on clicked pixels<br>{gain} hue every {lap}', cost: 50, growth: 1, from: 0, top: 1 },
  { id: 'autoSpeed', name: 'Shader Speed', tip: 'Auto Shader is 25% faster', cost: 10, growth: 1.4, from: 0, after: 'auto', unit: '%', word: 'speed' },
  { id: 'autoHue', name: 'Shader Power', tip: 'Auto Shader removes 100% more hue', cost: 20, growth: 1.2, from: 0, after: 'auto', top: 25, word: 'hue each time' },
  { id: 'spread', name: 'Spread', tip: 'Each time a pixel loses hue, it can start one next to it', cost: 10, growth: 1.25, from: 1, unit: '%', word: 'chance' },
  { id: 'sync', name: 'V-Sync', tip: 'All pixels lose hue at the same moment', cost: 500, growth: 1, from: 2, top: 1 },
]

export type PartId = 'direct' | 'double' | 'limit'

export type Part = { id: PartId, name: string, tip: string, cost: number, growth: number, top: number }

export const parts: Part[] = [
  { id: 'direct', name: 'Hardware Acceleration', tip: 'Turns off the beam on every grid<br>Hue is removed at 500% speed', cost: 1, growth: 1, top: 1 },
  { id: 'double', name: 'Double Lap', tip: '5% more chance to remove double hue', cost: 5, growth: 1.8, top: 10 },
  { id: 'limit', name: 'Higher Limit', tip: 'Raises the limit of Remove Hue from 25 to 35', cost: 25, growth: 1, top: 1 },
]
