export type Id = 'hue' | 'speed' | 'beams' | 'auto' | 'twice'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, growth: number, top?: number, unit?: string, step?: string }

export const upgrades: Upgrade[] = [
  { id: 'hue', name: 'Hue per lap', tip: 'More hue per lap', cost: 8, growth: 1.55 },
  { id: 'speed', name: 'Refresh rate', tip: 'Faster beams', cost: 25, growth: 2.8, top: 10, unit: 'x', step: '20%' },
  { id: 'beams', name: 'Beams', tip: 'More beams per pixel', cost: 250, growth: 9, top: 5 },
  { id: 'twice', name: 'Double lap', tip: 'Chance of double hue', cost: 1500, growth: 2, top: 10, unit: '%' },
  { id: 'auto', name: 'Autorun', tip: 'Beams never stop', cost: 40000, growth: 1, top: 1 },
]
