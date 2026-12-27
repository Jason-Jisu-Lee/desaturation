DEMO.grids.push({
  id: 'inlay',
  name: 'Inlay',
  make(c, live, dead) {
    const g = DEMO.gap(c), a = g >> 1, n = c - g, w = DEMO.lane(c), o = c >= 24 ? w : 0, groove = c >= 48 ? w : 1
    live.fill(a, a, n, n, 1)
    dead.fill(a, a, n, n, 1)
    if (o) {
      live.sides(a + o, a + o, n - 2 * o, groove, (x, y) => live.px(x, y, 251, .3))
      dead.sides(a + o, a + o, n - 2 * o, groove, (x, y) => dead.px(x, y, 2))
    }
    return { inset: [a, g - a], ring: w ? live.lane(a + o, a + o, n - 2 * o, groove, 0, true) : 0 }
  },
})
