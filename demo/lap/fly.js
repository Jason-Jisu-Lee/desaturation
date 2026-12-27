DEMO.laps.push({
  name: 'Fly',
  life: 1,
  late: true,
  draw(g, p, t) {
    const x0 = p.x + p.c / 2, y0 = p.y + 8, x1 = 48, y1 = 48
    for (let i = 0; i < 7; i++) {
      const k = Math.min(1, Math.max(0, (t - 0.12 - i * 0.035) / 0.64)), e = k * k * (3 - 2 * k), bend = Math.sin(e * Math.PI) * (90 + i * 12)
      if (!k || k === 1) continue
      const size = i < 2 ? 10 : i < 5 ? 8 : 6
      g.fillStyle = DEMO.theme.bg
      g.fillRect(DEMO.even(x0 + (x1 - x0) * e) - 2, DEMO.even(y0 + (y1 - y0) * e - bend) - 2, size + 4, size + 4)
      g.fillStyle = i ? p.color : '#fff'
      g.fillRect(DEMO.even(x0 + (x1 - x0) * e), DEMO.even(y0 + (y1 - y0) * e - bend), size, size)
    }
    if (t < 0.7) DEMO.rise(g, p, t / 0.7)
  },
})
