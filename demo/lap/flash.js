DEMO.flash = (g, blinks, now, f, w, c, wide) => {
  const one = DEMO.state.feel === 'one', k = c / 4, m = one ? 4 * ((k >= 24) + (k >= 64 ? DEMO.lane(k) - 1 : k >= 40 ? 2 : 1)) : DEMO.lane(c) + 1
  g.fillStyle = '#fff'
  for (const { i, at } of blinks) {
    const x = f.x + i % w * c + m, y = f.y + (i / w | 0) * c + m, top = Math.max(88, y), n = c - m * 2
    g.globalAlpha = one ? 0.35 : now - at < DEMO.flash.life / 2 ? 0.4 : 0.18
    g.fillRect(x, top, Math.min(n, wide - x), n - top + y)
  }
  g.globalAlpha = 1
}
DEMO.flash.life = 0.1
