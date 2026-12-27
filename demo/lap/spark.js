DEMO.fx.spark = (g, p, t) => {
  const big = p.c >= 150 ? 2 : 1, x = p.x + p.c / 2
  for (let i = 0; i < 16; i++) {
    const r = Math.abs(Math.sin(p.seed * 12.9 + i * 78.2) * 43758.5) % 1, a = -Math.PI * (0.03 + 0.94 * (i + r * 0.6) / 16), v = (40 + r * 62) * big, size = (t < 0.35 ? 6 : t < 0.65 ? 4 : 2) * big
    DEMO.bit(g, x + Math.cos(a) * v * DEMO.ease(t), p.y + Math.sin(a) * v * DEMO.ease(t) + 90 * big * t * t, size, DEMO.beam[i % 8], t < 0.75 ? 1 : 0.5)
  }
  if (t > 0.12) return
  g.fillStyle = '#fff'
  g.fillRect(DEMO.even(x) - 10 * big, p.y - 2 * big, 20 * big, 4 * big)
  g.fillRect(DEMO.even(x) - 2 * big, p.y - 10 * big, 4 * big, 20 * big)
}
