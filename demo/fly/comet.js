DEMO.flies.push({
  name: 'Comet',
  life: 0.95,
  land: 0.72,
  draw(g, p, s) {
    for (let i = 17; i >= 0; i--) {
      const k = DEMO.span(s - i * 0.013, 0, 0.72)
      if (k > 0 && k < 1) DEMO.bit(g, ...DEMO.route(p, k ** 1.9, 70), Math.max(2, 16 - DEMO.even(i * 0.85)), i < 2 ? '#fff' : i < 7 ? DEMO.theme.accent : p.color, i < 6 ? 1 : i < 12 ? 0.75 : 0.5)
    }
  },
})
