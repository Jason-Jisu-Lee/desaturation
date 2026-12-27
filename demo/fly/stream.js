DEMO.flies.push({
  name: 'Stream',
  life: 0.95,
  land: 0.7,
  draw(g, p, s) {
    for (let i = 7; i >= 0; i--) {
      const k = DEMO.span(s, i * 0.035, 0.7 + i * 0.035)
      if (k > 0 && k < 1) DEMO.bit(g, ...DEMO.route(p, k * k * (3 - 2 * k), 110), i < 2 ? 12 : i < 5 ? 10 : 6, i ? p.color : '#fff')
    }
  },
})
