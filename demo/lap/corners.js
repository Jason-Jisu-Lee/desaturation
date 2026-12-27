DEMO.fx.corners = (g, p, t) => {
  const k = t / 0.8
  if (k >= 1) return
  const m = DEMO.even(DEMO.ease(k) * DEMO.reach(p) * 0.7), arm = DEMO.even(p.c * 0.22), line = p.c >= 150 ? 6 : 4
  g.globalAlpha = k < 0.55 ? 1 : Math.ceil((1 - k) / 0.45 * 4) / 4
  g.fillStyle = DEMO.theme.accent
  for (const [x, y, sx, sy] of [[p.x - m, p.y - m, 1, 1], [p.x + p.c + m, p.y - m, -1, 1], [p.x - m, p.y + p.c + m, 1, -1], [p.x + p.c + m, p.y + p.c + m, -1, -1]]) {
    g.fillRect(sx > 0 ? x : x - arm, sy > 0 ? y : y - line, arm, line)
    g.fillRect(sx > 0 ? x : x - line, sy > 0 ? y + line : y - arm, line, arm - line)
  }
}
