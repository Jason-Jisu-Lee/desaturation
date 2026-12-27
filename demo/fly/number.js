DEMO.flies.push({
  name: 'Number',
  number: true,
  life: 1.05,
  land: 1,
  draw(g, p, s) {
    const up = 6 + DEMO.ease(DEMO.span(s, 0, 0.35)) * (DEMO.reach(p) + 8), x = p.x + p.c / 2, y = p.y - up
    for (let i = 6; i >= 1; i--) {
      const k = DEMO.span(s - i * 0.03, 0.42, 1)
      if (k > 0 && k < 1) DEMO.bit(g, ...DEMO.route(p, k ** 2.2, 50, x, y - 12), i < 3 ? 8 : i < 5 ? 6 : 4, p.color)
    }
    const k = DEMO.span(s, 0.42, 1), [nx, ny] = DEMO.route(p, k ** 2.2, 50, x, y - 12)
    if (k < 1) DEMO.say(g, p, nx, ny + 12, 1)
  },
})
