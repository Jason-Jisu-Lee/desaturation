export type Id = 'hue' | 'speed' | 'auto' | 'twice'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, growth: number, top?: number, unit?: string, step?: string }

export const upgrades: Upgrade[] = [
  { id: 'hue', name: 'Drain', tip: 'More hue per lap', cost: 8, growth: 1.025 },
  { id: 'speed', name: 'Refresh rate', tip: 'Faster laps', cost: 25, growth: 1.9, top: 15, unit: 'x', step: '20%' },
  { id: 'twice', name: 'Double lap', tip: 'Chance of double hue', cost: 600, growth: 1.8, top: 10, unit: '%' },
  { id: 'auto', name: 'Autorun', tip: 'Laps never stop', cost: 4000, growth: 1, top: 1 },
]
