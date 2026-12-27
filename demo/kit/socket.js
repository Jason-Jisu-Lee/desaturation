DEMO.grids.push({
  id: 'socket',
  name: 'Socket',
  make(c, live, dead) {
    const w = c >= 64 ? DEMO.lane(c) - 1 : c >= 40 ? 2 : c >= 12 ? 1 : 0, p = c >= 24 ? 1 : 0, o = p + w
    const n = c - 2 * o - (c >= 6 && c < 12 ? 1 : 0), cast = c >= 96 ? 3 : c >= 64 ? 2 : c >= 24 ? 1 : 0
    for (const t of [live, dead]) {
      t.fill(0, 0, c, c, 3)
      t.fill(o, o, n, n, 1)
      t.sides(p, p, c - 2 * p, w, (x, y, s) => t.px(x, y, s < 4 ? [2, 5, 8, 4][s] : c >= 64 ? 3 : x > y ? 2 : 5))
    }
    live.tone(o, o, n, cast, -.38)
    live.tone(o, o, cast, n, -.38)
    return { inset: [0, 0], ring: c < 6 ? 0 : w ? live.lane(p, p, c - 2 * p, w) : live.lane(0, 0, n, 1) }
  },
})
