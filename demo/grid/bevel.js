DEMO.grids.push({
  id: 'bevel',
  name: 'Bevel',
  make(c, live, dead) {
    const g = DEMO.gap(c), a = g >> 1, n = c - g, w = DEMO.lane(c)
    live.fill(a, a, n, n, 1)
    dead.fill(a, a, n, n, 1)
    if (c >= 16) live.sides(a, a, n, w, (x, y, s) => live.px(x, y, 1, [.38, .2, -.2, -.38, 0][s]))
    return { inset: [a, g - a], ring: w ? live.lane(a, a, n, w, 0, true) : 0 }
  },
})
