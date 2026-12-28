export const RATE = 44100

const { sin, exp, PI } = Math
const tone = (f: number, t: number, fade: number) => sin(2 * PI * f * t) * exp(-t / fade)

const kinds = {
  tick: { long: 0.05, loud: 0.7, notes: [0, 0.4, -0.4], wave: (t: number, noise: number, soft: number) => (noise - soft) * exp(-t / 0.003) * 0.6 + tone(2100, t, 0.006) },
  thud: { long: 0.12, loud: 1, notes: [0, 0.6, -0.6], wave: (t: number, _: number, soft: number) => tone(170, t, 0.028) + 0.35 * tone(420, t, 0.01) + soft * exp(-t / 0.006) * 1.4 },
}

const sound = (kind: keyof typeof kinds, pitch: number) => ({ ...kinds[kind], pitch })

export const sounds = [sound('tick', 0), sound('tick', -5), sound('tick', -10), sound('tick', -16), sound('thud', 0), sound('thud', 3), sound('thud', 6)]

export function samples({ long, loud, wave }: typeof sounds[number]) {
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
