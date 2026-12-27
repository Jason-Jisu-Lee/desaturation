DEMO.laps.push({
  name: 'Sparks',
  life: 0.9,
  draw(g, p, t) {
    const big = p.c >= 150 ? 2 : 1, x = p.x + p.c / 2, colors = ['#fff', '#f04f78', '#f79617', '#f9c22b', '#30e1b9', '#4d9be6']
    for (let i = 0; i < 14; i++) {
      const r = Math.abs(Math.sin(p.seed * 12.9 + i * 78.2) * 43758.5) % 1, a = -Math.PI * (0.06 + 0.88 * (i + r * 0.6) / 14), v = (44 + r * 60) * big, size = DEMO.even((t < 0.35 ? 6 : t < 0.65 ? 4 : 2) * big)
      g.globalAlpha = t < 0.75 ? 1 : 0.5
      g.fillStyle = colors[i % 6]
      g.fillRect(DEMO.even(x + Math.cos(a) * v * DEMO.ease(t)) - size / 2, DEMO.even(p.y + Math.sin(a) * v * DEMO.ease(t) + 90 * big * t * t) - size / 2, size, size)
    }
    g.globalAlpha = 1
    if (t < 0.12) {
      g.fillStyle = '#fff'
      g.fillRect(DEMO.even(x) - 8 * big, p.y - 2 * big, 16 * big, 6 * big)
      g.fillRect(DEMO.even(x) - 3 * big, p.y - 8 * big, 6 * big, 18 * big)
    }
    DEMO.rise(g, p, t)
  },
})
