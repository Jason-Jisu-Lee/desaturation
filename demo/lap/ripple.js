DEMO.fx.ripple = (g, p, t) => {
  for (const [late, color] of [[0, DEMO.theme.text], [0.16, DEMO.theme.accent]]) {
    const k = (t - late) / 0.7
    if (k < 0 || k >= 1) continue
    const m = DEMO.even(DEMO.ease(k) * DEMO.reach(p))
    g.globalAlpha = Math.ceil((1 - k) * 5) / 5
    g.fillStyle = color
    DEMO.box(g, p.x - m, p.y - m, p.c + m * 2, p.c + m * 2, k < 0.4 ? 4 : 2)
  }
}
