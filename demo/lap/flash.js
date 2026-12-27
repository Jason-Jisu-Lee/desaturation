DEMO.fx.flash = (g, p, t) => {
  const k = t * 1.7
  if (k >= 1) return
  const step = Math.ceil((1 - k) * 5) / 5
  g.globalAlpha = step
  g.fillStyle = k < 0.25 ? '#fff' : DEMO.theme.accent
  DEMO.box(g, p.x, p.y, p.c, p.c, Math.max(3, DEMO.lane(p.c)))
  g.globalAlpha = step * 0.5
  g.fillStyle = '#fff'
  g.fillRect(p.x, p.y, p.c, p.c)
}
