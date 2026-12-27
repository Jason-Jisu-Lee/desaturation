DEMO.grids.push({
  id: 'seamless',
  name: 'Seamless',
  make(c, live, dead) {
    const line = c >= 96 ? 2 : c >= 6 ? 1 : 0, e = c - line, k = c >= 48 ? 2 : c >= 16 ? 1 : 0
    for (const t of [live, dead]) {
      t.fill(0, 0, c, c, 1)
      t.fill(e, 0, line, e, 253, .24)
      t.fill(0, e, e, line, 254, .24)
      t.fill(e, e, line, line, 252, .24)
    }
    return { inset: [0, 0], ring: line ? live.lane(k, k, e - 2 * k, DEMO.lane(c), 0, true) : 0 }
  },
})
