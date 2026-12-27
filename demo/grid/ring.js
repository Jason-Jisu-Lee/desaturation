DEMO.grids.push({
  id: 'ring',
  name: 'Ring',
  make(c, live, dead) {
    const w = DEMO.lane(c), m = c >= 24 ? 1 : 0, track = c >= 40 ? w - 1 : c >= 12 ? 1 : 0, gap = c >= 96 ? 2 : c >= 24 ? 1 : 0
    const line = c >= 6 && c < 12 ? 1 : 0, n = c - 2 * m - line, o = m + track, i = o + gap
    for (const t of [live, dead]) {
      t.fill(0, 0, c, c, line ? 4 : 2)
      t.fill(m, m, n, n, c < 48 ? 4 : 8)
      t.fill(o, o, c - line - 2 * o, c - line - 2 * o, 2)
      t.fill(i, i, c - line - 2 * i, c - line - 2 * i, 1)
    }
    return { inset: [0, 0], ring: w ? live.lane(m, m, n, track || 1) : 0 }
  },
})
