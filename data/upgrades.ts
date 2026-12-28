export type Id = 'hue' | 'speed' | 'auto' | 'twice'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, growth: number, top?: number, unit?: string, word?: string }

export const upgrades: Upgrade[] = [
  { id: 'hue', name: 'More hue', tip: 'Every lap drains 1 more hue', cost: 8, growth: 1.025, word: 'hue per lap' },
  { id: 'speed', name: 'Refresh rate', tip: 'Every lap is 20% faster', cost: 25, growth: 1.9, top: 15, unit: 'x', word: 'speed' },
  { id: 'twice', name: 'Double lap', tip: 'A lap can pay double hue', cost: 600, growth: 1.8, top: 10, unit: '%', word: 'chance' },
  { id: 'auto', name: 'Autorun', tip: 'Laps run without clicking', cost: 4000, growth: 1, top: 1 },
]
