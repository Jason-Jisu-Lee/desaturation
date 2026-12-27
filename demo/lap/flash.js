DEMO.laps.push({
  name: 'Flash',
  life: 0.8,
  draw(g, p, t) {
    const k = Math.min(1, t * 1.8), step = Math.ceil((1 - k) * 5) / 5
    g.globalAlpha = step
    g.fillStyle = k < 0.25 ? '#fff' : DEMO.theme.accent
    DEMO.box(g, p.x, p.y, p.c, p.c, Math.max(3, DEMO.lane(p.c)))
    g.globalAlpha = step * 0.45
    g.fillStyle = '#fff'
    g.fillRect(p.x, p.y, p.c, p.c)
    DEMO.say(g, p, p.x + p.c / 2, p.y + p.c / 2 + (p.c >= 150 ? 15 : 10) - (t < 0.12 ? 0 : 4), t < 0.7 ? 1 : (1 - t) / 0.3)
  },
})
