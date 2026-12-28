export type Id = 'hue' | 'beam' | 'speed' | 'auto' | 'twice'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, growth: number, top?: number, unit?: string, word?: string }

export const upgrades: Upgrade[] = [
  { id: 'hue', name: 'Desaturation', tip: 'Every click drains 1 more hue', cost: 8, growth: 1.02, word: 'hue per click' },
  { id: 'beam', name: 'Beam', tip: 'A click starts a beam for a short time<br>Every lap drains as much as a click', cost: 400, growth: 1, top: 1 },
  { id: 'speed', name: 'Refresh rate', tip: 'Laps are 10% faster', cost: 25, growth: 1.25, top: 30, unit: 'x', word: 'speed' },
  { id: 'twice', name: 'Double lap', tip: 'A lap can pay double hue', cost: 600, growth: 1.6, top: 10, unit: '%', word: 'chance' },
  { id: 'auto', name: 'Autorun', tip: 'Laps run without clicking', cost: 4000, growth: 1, top: 1 },
]
