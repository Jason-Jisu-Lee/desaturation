DEMO.flies.push({
  name: 'Swirl',
  life: 1,
  land: 0.82,
  draw(g, p, s) {
    const wide = p.c >= 150 ? 30 : 18
    for (let i = 21; i >= 0; i--) {
      const j = i >> 1, k = DEMO.span(s - j * 0.012, 0, 0.82), e = k ** 1.7
      if (k <= 0 || k >= 1) continue
      const [x, y] = DEMO.route(p, e, 60), [x1, y1] = DEMO.route(p, Math.min(1, e + 0.01), 60), L = Math.hypot(x1 - x, y1 - y) || 1, off = Math.sin(e * 22 + (i & 1) * Math.PI) * wide * Math.min(1, e * 8, (1 - e) * 5)
      DEMO.bit(g, x - (y1 - y) / L * off, y + (x1 - x) / L * off, Math.max(4, 12 - DEMO.even(j * 0.9)), j < 1 ? '#fff' : i & 1 ? p.color : DEMO.theme.accent, j < 7 ? 1 : 0.75)
    }
  },
})
