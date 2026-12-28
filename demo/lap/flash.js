DEMO.flash = (g, blinks, now, f, w, c, wide) => {
  const m = c < 12 ? 0 : DEMO.lane(c) + 1
  g.fillStyle = '#fff'
  for (const { i, at } of blinks) {
    const x = f.x + i % w * c + m, y = f.y + (i / w | 0) * c + m, top = Math.max(88, y), n = c - m * 2
    g.globalAlpha = now - at < DEMO.flash.life / 2 ? 0.4 : 0.18
    g.fillRect(x, top, Math.min(n, wide - x), n - top + y)
  }
  g.globalAlpha = 1
}
DEMO.flash.life = 0.1
