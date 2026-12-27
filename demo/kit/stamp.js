DEMO.grids = []
DEMO.inks = ['#0b0b0e', '#17171c', '#2a2a33', '#121216', '#000000', '#3a3a44', '#1e1e25', '#55555c']
DEMO.gap = c => c >= 48 ? 4 : c >= 16 ? 2 : c >= 6 ? 1 : 0
DEMO.lane = c => c >= 160 ? 8 : c >= 96 ? 6 : c >= 64 ? 4 : c >= 40 ? 3 : c >= 24 ? 2 : c >= 6 ? 1 : 0
DEMO.tile = (data, c, side) => {
  const at = (x, y) => (y * c * 2 + x + side * c) * 4
  const t = {
    px(x, y, ink, shade = 0) {
      const i = at(x, y)
      data[i] = ink
      data[i + 1] = 128 + Math.round(shade * 127)
    },
    fill(x, y, w, h, ink, shade) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) t.px(i, j, ink, shade)
    },
    tone(x, y, w, h, shade) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (data[at(i, j)] === 1) t.px(i, j, 1, shade)
    },
    sides(x, y, n, w, cb) {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const up = j, l = i, r = n - 1 - i, b = n - 1 - j, d = Math.min(up, l, r, b)
        if (d < w) cb(x + i, y + j, d === up ? (d === r ? 4 : 0) : d === b ? (d === l ? 4 : 3) : d === l ? 1 : 2)
      }
    },
    mark(x, y, v) {
      const i = at(x, y)
      data[i + 2] = v & 255
      data[i + 3] = (v >> 8) + 1
    },
    lane(x, y, n, w, bend = 0, key = false) {
      const s = n - w, P = s * 4, start = (n >> 1) - w, deep = (i, j) => Math.min(i, j, n - 1 - i, n - 1 - j), on = (i, j) => data[at(x + i, y + j) + 3]
      const k = (i, j) => j < w && i >= w ? i - w : i >= s && j >= w ? s + j - w : j >= s && i < s ? s * 3 - 1 - i : s * 4 - 1 - j
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const a = Math.min(i, n - 1 - i), b = Math.min(j, n - 1 - j), d = Math.max(0, Math.min(a, b) - w + 1), flat = b <= a
        if (d && !(a < w + bend && b < w + 2 * bend || a < w + 2 * bend && b < w + bend)) continue
        t.mark(x + i, y + j, (k(flat ? i : i * 2 < n ? i - d : i + d, !flat ? j : j * 2 < n ? j - d : j + d) - start + P) % P)
      }
      if (key && w > 1) for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) if (on(i, j)) for (let q = 0; q < 9; q++) {
        const u = i + q % 3 - 1, v = j + (q / 3 | 0) - 1
        if (!on(u, v) && deep(u, v) > deep(i, j)) data[at(x + i, y + j) + 3] |= 128
      }
      return P
    },
  }
  return t
}
DEMO.stamps = (id, c) => {
  const cache = DEMO.stamps.cache ??= {}, key = id + c
  if (cache[key]) return cache[key]
  const data = new Uint8Array(c * c * 8), grid = DEMO.grids.find(g => g.id === id) ?? DEMO.grids[0]
  const out = grid.make(c, DEMO.tile(data, c, 0), DEMO.tile(data, c, 1)), blocks = c < 16 ? 3 : 8
  return cache[key] = { ...out, data, blocks, block: Math.max(1, Math.round(out.ring * 0.36 / blocks)), cap: DEMO.lane(c) >= 4 ? 2 : 1 }
}
