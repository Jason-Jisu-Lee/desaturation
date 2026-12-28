export const RATE = 44100

type Sound = { long: number, loud: number, notes: number[], wave: (t: number, noise: number, soft: number) => number }

const { sin, exp, PI } = Math
const tone = (f: number, t: number, fade: number) => sin(2 * PI * f * t) * exp(-t / fade)
const JAZZ = [0, 3, 5, 7, 10]

export const sounds: Sound[] = [
  { long: 0.05, loud: 0.7, notes: [0, 0.4, -0.4], wave: (t, noise, soft) => (noise - soft) * exp(-t / 0.003) * 0.6 + tone(2100, t, 0.006) },
  { long: 0.16, loud: 0.8, notes: [0, 1, 2, -1], wave: t => sin(2 * PI * (430 * t + 2600 * t * t)) * exp(-t / 0.035) },
  { long: 0.6, loud: 0.9, notes: JAZZ, wave: t => tone(349.2, t, 0.13) + 0.35 * tone(1396.8, t, 0.03) + 0.12 * tone(3490, t, 0.01) },
  { long: 1.2, loud: 0.5, notes: JAZZ, wave: t => tone(1046.5, t, 0.3) + 0.3 * tone(2888, t, 0.12) + 0.12 * tone(5650, t, 0.05) },
  { long: 0.12, loud: 1, notes: [0, 0.6, -0.6], wave: (t, _, soft) => tone(170, t, 0.028) + 0.35 * tone(420, t, 0.01) + soft * exp(-t / 0.006) * 1.4 },
]

export function samples({ long, loud, wave }: Sound) {
  const data = new Float32Array(Math.round(long * RATE)), win = RATE * 0.03
  let soft = 0, best = 0
  for (let i = 0; i < data.length; i++) {
    const noise = Math.random() * 2 - 1, t = i / RATE
    soft += (noise - soft) * 0.12
    data[i] = wave(t, noise, soft) * Math.min(1, t / 0.0015) * Math.min(1, (long - t) / 0.02)
  }
  for (let i = 0; i < data.length; i += win / 3) best = Math.max(best, Math.sqrt(data.slice(i, i + win).reduce((a, v) => a + v * v, 0) / win))
  const peak = data.reduce((a, v) => Math.max(a, Math.abs(v)), 0), level = Math.min(0.09 / best, 0.7 / peak) * loud
  return data.map(v => v * level)
}
