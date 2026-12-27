DEMO.flies.push({
  name: 'Beam',
  life: 1,
  land: 0.78,
  draw(g, p, s) {
    const size = p.c >= 150 ? 12 : 8, L = Math.hypot(p.x + p.c / 2 - DEMO.goal[0], p.y - DEMO.goal[1]), k = s, e = k * k * (3 - 2 * k) * (1 + 24 * size / L)
    for (let i = 23; i >= 0; i--) {
      const at = e - i * size * 0.9 / L
      if (at > 0 && at < 1) DEMO.bit(g, ...DEMO.route(p, at, 60 + Math.sin(at * Math.PI * 2) * 60), size, DEMO.beam[i / 3 | 0])
    }
  },
})
