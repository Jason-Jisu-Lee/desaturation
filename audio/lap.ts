import { RATE, samples, sounds } from './sounds'

const GAP = 0.09

export const lapSound = { pick: 0 }

let ctx: AudioContext | null = null, next = 0
const made = new Map<number, AudioBuffer>()

export function ring(laps: number) {
  const { pick } = lapSound
  if (!pick || document.hidden) return
  ctx ??= new AudioContext()
  if (ctx.state !== 'running') return void ctx.resume()
  if (ctx.currentTime < next) return
  next = ctx.currentTime + GAP * (1 + Math.random() * 0.3)
  if (!made.has(pick)) {
    const data = samples(sounds[pick - 1]), buffer = ctx.createBuffer(1, data.length, RATE)
    buffer.copyToChannel(data, 0)
    made.set(pick, buffer)
  }
  const { notes } = sounds[pick - 1], source = new AudioBufferSourceNode(ctx, { buffer: made.get(pick), playbackRate: 2 ** (notes[Math.floor(Math.random() * notes.length)] / 12) })
  source.connect(new GainNode(ctx, { gain: Math.min(1, (1.4 / laps) ** 0.3) })).connect(ctx.destination)
  source.start()
}
