import { homedir } from 'node:os'
import { pathToFileURL } from 'node:url'

const { PixelBuf } = await import(pathToFileURL(homedir() + '/.claude/skills/pixelcore/assets/engine/gfx/pixelbuf.js').href)

export const N = 96, CX = 47.5, CY = 43
export const MAT = { skin: 1, hair: 2, cloth: 3, lip: 4, white: 5, lash: 6, room: 7, lamp: 8, frame: 9, glint: 10, wrap: 11, inner: 12, night: 13 }

const LIGHT = [-0.2, 0.24, 0.95], RIM = [0.93, -0.36]

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const bump = (u, v, cu, cv, su, sv) => Math.exp(-(((u - cu) / su) ** 2 + ((v - cv) / sv) ** 2))
export const mixed = (table, v) => {
  for (let i = 1; i < table.length; i++) if (v <= table[i][0]) {
    const [a, x] = table[i - 1], [b, y] = table[i]
    return x + (y - x) * (v - a) / (b - a)
  }
  return 0
}
export const rough = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

export function part() {
  const buf = new PixelBuf(N, N), tone = new Float32Array(N * N).fill(-1), rim = new Uint8Array(N * N)
  const at = (x, y) => y * N + x
  const api = {
    sculpt(mat, height, { gain = 1, lift = 0, dark = () => 0, edge = 1, rims = () => true } = {}) {
      const h = (x, y) => height(x - CX, y - CY)
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const z = h(x, y)
        if (z === null) continue
        const side = (a, b, c) => {
          const p = h(a, b), q = h(x * 2 - a, y * 2 - b)
          return p !== null ? p - z : q !== null ? Math.min(z - q, 0) - c : -c
        }
        const nx = -(side(x + 1, y, edge) - side(x - 1, y, edge)) / 2, ny = -(side(x, y + 1, edge) - side(x, y - 1, edge)) / 2, l = Math.hypot(nx, ny, 1)
        buf.brush({ z: 0.5 })
        buf.put(x, y, mat)
        buf.setNormal(x, y, nx / l, ny / l)
        const far = Math.hypot((x - 47.5) / 62, (y - 50) / 66), lit = clamp((nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / l)
        tone[at(x, y)] = clamp(lit ** 1.9 * (1 - 0.62 * far ** 1.7) * gain + lift - dark(x - CX, y - CY))
        rim[at(x, y)] = rims(x - CX, y - CY) ? Math.round(clamp(((nx * RIM[0] + ny * RIM[1]) / l - 0.62) / 0.3) * 3) : 0
      }
      return api
    },
    dot(x, y, mat, t = 0.5, r = 0) {
      if (x < 0 || y < 0 || x >= N || y >= N) return api
      buf.brush({ z: 0.5 })
      buf.put(x, y, mat)
      tone[at(x, y)] = t
      rim[at(x, y)] = r
      return api
    },
    rect(x, y, w, h, mat, t, r = 0) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) api.dot(i, j, mat, t, r)
      return api
    },
    rows(x, y, rows, keys) {
      rows.forEach((row, j) => [...row].forEach((c, i) => keys[c] && api.dot(x + i, y + j, ...keys[c])))
      return api
    },
    done() {
      const step = new Int8Array(N * N).map((_, i) => tone[i] < 0 ? -1 : Math.min(7, Math.floor(tone[i] * 8)))
      const mat = i => buf.albedo[i * 4 + 2]
      for (let pass = 0; pass < 2; pass++) {
        const was = step.slice()
        for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
          const i = at(x, y), near = [i - 1, i + 1, i - N, i + N].filter(k => was[k] >= 0 && mat(k) === mat(i))
          if (was[i] < 0 || near.length < 3 || near.some(k => was[k] === was[i])) continue
          step[i] = was[near.sort((a, b) => was[a] - was[b])[near.length >> 1]]
        }
      }
      const out = new Uint8Array(N * N * 4)
      for (let i = 0; i < N * N; i++) if (step[i] >= 0) out.set([mat(i), step[i] * 32 + 16, rim[i] * 64 + 32, 255], i * 4)
      return out
    },
  }
  return api
}
