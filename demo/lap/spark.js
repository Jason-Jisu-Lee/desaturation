{
  const OUT = 0.3, LAND = 0.78, mix = (rgb, to, k) => `rgb(${rgb.map(v => Math.round(v + (to - v) * k)).join()})`
  DEMO.spark = (i, n, at, rgb, c, many) => {
    const { spark, size } = DEMO.state, kinds = DEMO.sparks.filter(k => k.move), kind = DEMO.sparks[spark].move ? DEMO.sparks[spark] : kinds[Math.random() * kinds.length | 0]
    const base = Math.max(...rgb) < 110 ? rgb.map(v => v + (255 - v) * 0.4) : rgb, big = c >= 150 ? 1 : 0
    const shades = [mix(base, 255, 0), mix(base, 255, 0.35), mix(base, 255, 0.7), mix(base, 0, 0.25)]
    return {
      i, n, at, c, kind,
      reach: [36, 58, 88][size] * (big ? 1.7 : 1) * (0.85 + Math.random() * 0.3),
      turn: Math.random(),
      side: Math.random() < 0.5 ? -1 : 1,
      bend: 40 + Math.random() * 60,
      bits: Array.from({ length: many }, (_, k) => ({ k, of: many, r: Math.random(), q: Math.random(), color: shades[(k + n) % 4], size: [4, 6, 10][size] + big * 4 + (k % 3 ? 0 : 2) })),
    }
  }
  DEMO.spark.land = LAND
  DEMO.spark.draw = (g, p) => {
    const out = DEMO.span(p.s, 0, OUT), k = DEMO.span(p.s, OUT, LAND), e = k * k, apart = 1 - DEMO.ease(Math.min(1, k * 1.8))
    const [gx, gy] = DEMO.goal, dx = gx - p.x, dy = gy - p.y, L = Math.hypot(dx, dy) || 1, b = Math.sin(e * Math.PI) * p.bend
    const x = p.x + dx * e - dy / L * b, y = p.y + dy * e + dx / L * b
    for (const bit of apart > 0.04 ? p.bits : p.bits.slice(0, 1)) {
      const [ox, oy] = p.kind.move(bit, out, p), one = DEMO.px() === 4, n = Math.max(4, DEMO.even(k > 0.85 ? bit.size * 0.6 : bit.size))
      const u = DEMO.even(x + ox * p.reach * apart - n / 2), v = DEMO.even(y + oy * p.reach * apart - n / 2)
      g.fillStyle = DEMO.theme.bg
      if (one) {
        g.fillRect(u - 4, v, n + 8, n)
        g.fillRect(u, v - 4, n, n + 8)
      } else g.fillRect(u - 2, v - 2, n + 4, n + 4)
      g.fillStyle = bit.color
      g.fillRect(u, v, n, n)
    }
  }
}
