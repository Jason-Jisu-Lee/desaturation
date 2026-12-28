export type Id = 'hue' | 'speed' | 'beams' | 'auto' | 'twice'

export type Upgrade = { id: Id, name: string, tip: string, cost: number, growth: number, top?: number }

export const upgrades: Upgrade[] = [
  { id: 'hue', name: 'Hue per lap', tip: 'More hue from every lap.', cost: 8, growth: 1.55 },
  { id: 'speed', name: 'Refresh rate', tip: 'Beams run faster.', cost: 25, growth: 1.6, top: 20 },
  { id: 'beams', name: 'Beams', tip: 'One more beam on every pixel.', cost: 250, growth: 9, top: 5 },
  { id: 'auto', name: 'Autorun', tip: 'Beams keep running on their own.', cost: 40000, growth: 1, top: 1 },
  { id: 'twice', name: 'Double lap', tip: 'A chance for a lap to count twice.', cost: 1500, growth: 2, top: 10 },
]
