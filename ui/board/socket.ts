import { rgb } from '../gl/program'

const inks = ['#0b0b0e', '#17171c', '#2a2a33', '#121216', '#1e1e25']

export const tinted = (tint: number[]) => inks.flatMap(hex => rgb(hex).map((v, i) => v * tint[i]))

export const lane = (c: number) => c >= 224 ? 12 : c >= 160 ? 8 : c >= 96 ? 6 : c >= 64 ? 4 : c >= 40 ? 3 : c >= 24 ? 2 : c >= 6 ? 1 : 0

export type Stamp = { data: Uint8Array, ring: number, blocks: number, block: number, cap: number, edge: number, face: number, cast: number }

export function socket(c: number): Stamp {
  const data = new Uint8Array(c * c * 8), wall = c >= 64 ? lane(c) - 1 : c >= 40 ? 2 : c >= 12 ? 1 : 0, p = c >= 24 ? 1 : 0, o = p + wall
  const n = c - 2 * o - (c >= 6 && c < 12 ? 1 : 0), cast = c >= 96 ? 3 : c >= 64 ? 2 : c >= 24 ? 1 : 0, blocks = c < 16 ? 3 : 8
  const px = (side: number, x: number, y: number, ink: number, shade = 0) => data.set([ink, 128 + Math.round(shade * 127)], (y * c * 2 + x + side * c) * 4)
  for (const side of [0, 1]) for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) {
    const i = x - o, j = y - o
    if (i >= 0 && j >= 0 && i < n && j < n) {
      px(side, x, y, 1, !side && (i < cast || j < cast) ? -.38 : 0)
      continue
    }
    const l = x - p, t = y - p, m = c - 2 * p, r = m - 1 - l, b = m - 1 - t, d = Math.min(l, t, r, b)
    if (d < 0 || d >= wall) px(side, x, y, 3)
    else if (d === t ? d === r : d === b && d === l) px(side, x, y, c >= 64 ? 3 : x > y ? 2 : 5)
    else px(side, x, y, d === t ? 2 : d === b ? 4 : d === l ? 5 : 6)
  }
  const ring = c < 6 ? 0 : wall ? track(data, c, p, c - 2 * p, wall) : track(data, c, 0, n, 1)
  return { data, ring, blocks, block: Math.max(1, Math.round(ring * 0.36 / blocks)), cap: lane(c) >= 4 ? 2 : 1, edge: o, face: n, cast }
}

function track(data: Uint8Array, c: number, p: number, n: number, w: number) {
  const s = n - w, P = s * 4, start = (n >> 1) - w
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if (Math.min(i, j, n - 1 - i, n - 1 - j) >= w) continue
    const k = j < w && i >= w ? i - w : i >= s && j >= w ? s + j - w : j >= s && i < s ? s * 3 - 1 - i : s * 4 - 1 - j, v = (k - start + P) % P
    data.set([v & 255, (v >> 8) + 1], ((p + j) * c * 2 + p + i) * 4 + 2)
  }
  return P
}
