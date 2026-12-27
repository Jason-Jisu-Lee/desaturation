DEMO.grids.push({
  id: 'cut',
  name: 'Cut corners',
  make(c, live, dead) {
    const g = DEMO.gap(c), a = g >> 1, n = c - g, w = DEMO.lane(c), u = c >= 64 ? 2 : c >= 24 ? 1 : 0
    live.fill(0, 0, c, c, 3)
    dead.fill(0, 0, c, c, 3)
    dead.fill(a, a, n, n, 1)
    const ring = w ? live.lane(a, a, n, w, u, true) : 0
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = Math.min(i, n - 1 - i), y = Math.min(j, n - 1 - j)
      if (x < u && y < 2 * u || x < 2 * u && y < u) live.mark(a + i, a + j, -1)
      else live.px(a + i, a + j, 1)
    }
    return { inset: [0, 0], ring }
  },
})
