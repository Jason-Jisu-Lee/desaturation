const FLIGHT = 0.32, FIRST = 0.55, ROOM = 3.4, GAP = 0.28, STEP = 1 / 120, CLOSE = 256, SIZE = 6

export type Plan = { spots: Float32Array<ArrayBuffer>, stride: number, end: number, zoom: (t: number) => number }

const clamp = (v: number, from = 0, to = 1) => Math.min(to, Math.max(from, v))
const soft = (v: number) => v * v * (3 - 2 * v)

export function plan(w: number, h: number, cell: number, slow: boolean): Plan {
  const n = w * h, last = 0.9 + 4 * clamp(Math.log(n) / Math.log(1e4)), first = slow ? FIRST : FLIGHT, from = first + 0.05, span = last - from
  let low = 1e-3, high = 40
  for (let i = 0; i < 50 && n > 1; i++) {
    const a = (low + high) / 2
    if (span * Math.log(1 + Math.expm1(a) / (n - 1)) / a < GAP) low = a
    else high = a
  }
  const rise = Math.expm1(low), land = (k: number) => n > 1 ? from + span * Math.log(1 + k / (n - 1) * rise) / low : from
  const count = (t: number) => t < from ? 0 : Math.min(n, 1 + (n - 1) * Math.expm1(low * (t - from) / span) / rise)
  const near = n > 1 ? Math.max(1, CLOSE / cell) : 1.3, zooms: number[] = []
  for (let t = 0, a = Math.log(near), b = a; t < last + 0.2; t += STEP) {
    const want = n > 1 ? Math.log(clamp(1 / Math.sqrt(Math.min(1, Math.max(1, count(t + 0.32)) * ROOM / n)), 1, near)) : 0
    a += (want - a) * STEP / 0.16
    b += (a - b) * STEP / 0.16
    zooms.push(Math.exp(b * (1 - soft(clamp((t - last + 0.35) / 0.45)))))
  }
  const spots = new Float32Array(n * SIZE)
  grow(w, h, (k, i, by, dx, dy) => spots.set([i % w, Math.floor(i / w), land(k), by < 0 ? first : clamp(land(k) - land(by), 0.08, FLIGHT), dx, dy], k * SIZE))
  return {
    spots, stride: SIZE, end: last + 0.1,
    zoom(t) {
      const k = clamp(t / STEP, 0, zooms.length - 1), i = Math.floor(k)
      return zooms[i] + ((zooms[i + 1] ?? 1) - zooms[i]) * (k - i)
    },
  }
}

function grow(w: number, h: number, set: (k: number, i: number, by: number, dx: number, dy: number) => void) {
  const taken = new Uint8Array(w * h), edge = [[Math.floor(h / 2) * w + Math.floor(w / 2), -1, 0, 0]]
  for (let k = 0; edge.length;) {
    const j = Math.floor(Math.random() * edge.length), [i, by, dx, dy] = edge[j]
    edge[j] = edge.at(-1)!
    edge.pop()
    if (taken[i]) continue
    taken[i] = 1
    const x = i % w, y = Math.floor(i / w)
    set(k, i, by, dx, dy)
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + u >= 0 && x + u < w && y + v >= 0 && y + v < h && !taken[i + u + v * w]) edge.push([i + u + v * w, k, u, v])
    k++
  }
}
