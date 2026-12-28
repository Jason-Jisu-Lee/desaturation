import { RATE, samples, sounds } from './sounds'

const GAP = 0.12, FAINT = 0.2

export const lapSound = { pick: 0 }

let ctx: AudioContext | null = null, next = 0
const made = new Map<number, AudioBuffer>()

export function ring(laps: number) {
  const { pick } = lapSound
  if (!pick || document.hidden) return
  ctx ??= new AudioContext()
  if (ctx.state !== 'running') return void ctx.resume()
  if (ctx.currentTime < next) return
  next = ctx.currentTime + GAP
  const { notes, pitch } = sounds[pick - 1]
  if (!made.has(pick)) {
    const data = samples(sounds[pick - 1]), buffer = ctx.createBuffer(1, data.length, RATE)
    buffer.copyToChannel(data, 0)
    made.set(pick, buffer)
  }
  const source = new AudioBufferSourceNode(ctx, { buffer: made.get(pick), playbackRate: 2 ** ((pitch + notes[Math.floor(Math.random() * notes.length)]) / 12) })
  source.connect(new GainNode(ctx, { gain: Math.max(FAINT, Math.min(1, (1.4 / laps) ** 0.5)) })).connect(ctx.destination)
  source.start()
}
