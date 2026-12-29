const files: Record<string, string> = import.meta.glob('../assets/sound/music/*.{mp3,ogg,opus,m4a,wav,flac}', { query: '?url', import: 'default', eager: true })

const title = (path: string) => path.split('/').pop()!.replace(/\.\w+$/, '').replace(/^(0\d|\d+ *[._-])[ ._-]*/, '').replaceAll('_', ' ').replace(/(^| )\S/g, c => c.toUpperCase())

const KEY = 'desaturation-music', stored = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {}
}

const songs = Object.entries(files).map(([path, url]) => ({ name: title(path), url }))
const LOUD = 0.5, FADE = 2, QUICK = 0.4, EDGE = [1, 4, 12, 36, 110], bins = new Uint8Array(512), peak = [4, 4, 4, 4]
let ac: AudioContext | undefined, el: HTMLAudioElement, out: GainNode, scope: AnalyserNode, at = 0, ending = false, rest = 0, off = stored() === 'off'

export const any = songs.length > 0
export const muted = () => off
export const song = () => ac ? songs[at].name : ''

function fade(to: number, seconds: number) {
  const g = out.gain, t = ac!.currentTime
  g.cancelScheduledValues(t)
  g.setValueAtTime(g.value, t)
  g.linearRampToValueAtTime(to, t + seconds)
}

function go(seconds: number) {
  clearTimeout(rest)
  ending = false
  el.play().catch(() => {})
  fade(LOUD, seconds)
}

function play(i: number) {
  at = i % songs.length
  el.src = songs[at].url
  if (!off) go(FADE)
}

function wake() {
  ac = new AudioContext()
  el = new Audio()
  out = new GainNode(ac, { gain: 0 })
  scope = new AnalyserNode(ac, { fftSize: 1024, smoothingTimeConstant: 0.7, maxDecibels: -16 })
  ac.createMediaElementSource(el).connect(out).connect(scope).connect(ac.destination)
  el.onended = () => play(at + 1)
  el.onerror = () => setTimeout(play, 1000, at + 1)
  el.ontimeupdate = () => {
    if (ending || off || !(el.duration - el.currentTime < FADE)) return
    ending = true
    fade(0, el.duration - el.currentTime)
  }
  play(at)
}

export function toggle() {
  off = !off
  try {
    localStorage.setItem(KEY, off ? 'off' : 'on')
  } catch {}
  if (!ac) return
  if (!off) return go(QUICK)
  fade(0, QUICK)
  rest = setTimeout(() => el.pause(), QUICK * 1000 + 50)
}

export function levels() {
  if (ac) scope.getByteFrequencyData(bins)
  return peak.map((top, i) => {
    let sum = 0
    for (let k = EDGE[i]; k < EDGE[i + 1]; k++) sum += bins[k]
    const loud = 10 ** (sum / (EDGE[i + 1] - EDGE[i]) / 57)
    peak[i] = Math.max(loud, top * 0.997, 4)
    return (loud - 1) / peak[i]
  })
}

if (any) addEventListener('click', wake, { once: true, capture: true })
