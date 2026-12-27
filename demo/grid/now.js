DEMO.grids.push({
  id: 'now',
  name: 'Now',
  make(c, live, dead) {
    const g = DEMO.gap(c), a = g >> 1, n = c - g
    live.fill(a, a, n, n, 1)
    dead.fill(a, a, n, n, 1)
    return { inset: [a, g - a], ring: g ? live.lane(a, a, n, DEMO.lane(c), 0, true) : 0 }
  },
})
