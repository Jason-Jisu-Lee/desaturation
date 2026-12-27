DEMO.flies.push({
  name: 'Burst',
  life: 1.15,
  land: 0.85,
  draw(g, p, s) {
    for (let i = 0; i < 9; i++) {
      const r = Math.abs(Math.sin(p.seed * 3.7 + i * 41.3) * 9871.3) % 1, a = -Math.PI * (0.08 + 0.84 * (i + r * 0.5) / 9), v = (30 + r * 50) * (p.c >= 150 ? 1.7 : 1)
      const out = DEMO.ease(DEMO.span(s, 0, 0.32)), k = DEMO.span(s, 0.34 + i * 0.035, 0.85 + i * 0.035)
      if (k < 1) DEMO.bit(g, ...DEMO.route(p, k * k * k, 30, p.x + p.c / 2 + Math.cos(a) * v * out, p.y + Math.sin(a) * v * out), 10 - DEMO.even(k * 4), i % 3 ? p.color : '#fff')
    }
  },
})
