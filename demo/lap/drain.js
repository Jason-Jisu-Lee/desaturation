DEMO.fx.drain = (g, p, t) => {
  for (const [late, line] of [[0, 6], [0.12, 4], [0.24, 2]]) {
    const k = (t - late) / 0.6
    if (k < 0 || k >= 1) continue
    const m = DEMO.even(DEMO.lane(p.c) + DEMO.ease(k) * p.c * 0.42)
    g.globalAlpha = Math.ceil((1 - k) * 5) / 5
    g.fillStyle = '#fff'
    DEMO.box(g, p.x + m, p.y + m, p.c - m * 2, p.c - m * 2, line)
  }
}
