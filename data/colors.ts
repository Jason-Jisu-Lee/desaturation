export type Look = Record<'bg' | 'text' | 'dim' | 'off' | 'line' | 'accent', string> & { tint: number[], ramp: string[] }

export const looks = {
  midnight: { bg: '#0c1322', text: '#f2f0e8', dim: '#94a2ba', off: '#5d6d88', line: '#26344e', accent: '#f4b969', tint: [0.85, 1, 1.4], ramp: ['#0c1322', '#101a2c', '#152136', '#1b2a42', '#22344f', '#2a405e'] },
  teal: { bg: '#07171a', text: '#f1f1e6', dim: '#8fabab', off: '#557477', line: '#1b3a3f', accent: '#ff9f7c', tint: [0.7, 1.1, 1.15], ramp: ['#07171a', '#0a1e22', '#0e272b', '#133136', '#193d42', '#214a50'] },
  wine: { bg: '#1a0b12', text: '#f7ebdd', dim: '#b8959a', off: '#80606a', line: '#43212e', accent: '#f2b27c', tint: [1.45, 0.85, 1.05], ramp: ['#1a0b12', '#220f18', '#2b141f', '#361a27', '#432231', '#522b3c'] },
  forest: { bg: '#0a1610', text: '#f3efdd', dim: '#98ac9b', off: '#5c7462', line: '#20392a', accent: '#e4c871', tint: [0.8, 1.2, 0.95], ramp: ['#0a1610', '#0e1d15', '#13261c', '#193124', '#203d2d', '#294a38'] },
  ink: { bg: '#08090c', text: '#f2f0e8', dim: '#989ca8', off: '#626773', line: '#272a34', accent: '#f4b969', tint: [1, 1, 1.15], ramp: ['#050608', '#07080b', '#090b0f', '#0c0e13', '#0f1218', '#13161e'] },
} satisfies Record<string, Look>
