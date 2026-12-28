{
  const OUT = 0.3, LAND = 0.78, FREE = 7, MOST = 16, FULL = 500
  const mix = (rgb, to, k) => `rgb(${rgb.map(v => Math.round(v + (to - v) * k)).join()})`
  DEMO.boxes = hue => hue <= FREE ? hue : Math.min(MOST, Math.round(FREE + (MOST - FREE) * Math.log(hue / FREE) / Math.log(FULL / FREE)))
  DEMO.spark = (i, n, at, face, c) => {
    const many = DEMO.boxes(n), big = c >= 150, rgb = [...face], base = Math.max(...rgb) < 110 ? rgb.map(v => v + (255 - v) * 0.4) : rgb
    const shades = [mix(base, 255, 0), mix(base, 255, 0.35), mix(base, 255, 0.7), mix(base, 0, 0.25)]
    return {
      i, n, at, c,
      size: big ? 10 : 6,
      bend: 40 + Math.random() * 60,
      bits: Array.from({ length: many }, (_, k) => {
        const a = -Math.PI * (0.08 + 0.84 * (k + Math.random()) / many), v = (28 + Math.random() * 46) * (big ? 1.7 : 1)
        return { x: Math.cos(a) * v, y: Math.sin(a) * v, color: shades[k % 4] }
      }),
    }
  }
  DEMO.spark.land = LAND
  DEMO.spark.draw = (g, p) => {
    const out = DEMO.ease(DEMO.span(p.s, 0, OUT)), k = DEMO.span(p.s, OUT, LAND), e = k * k, apart = out * (1 - DEMO.ease(Math.min(1, k * 1.8)))
    const [gx, gy] = DEMO.goal, dx = gx - p.x, dy = gy - p.y, L = Math.hypot(dx, dy) || 1, b = Math.sin(e * Math.PI) * p.bend
    const x = p.x + dx * e - dy / L * b, y = p.y + dy * e + dx / L * b, n = k > 0.85 ? 4 : p.size
    for (const bit of k > 0 && apart < 0.04 ? p.bits.slice(0, 1) : p.bits) {
      const u = DEMO.even(x + bit.x * apart - n / 2), v = DEMO.even(y + bit.y * apart - n / 2)
      g.fillStyle = DEMO.theme.bg
      g.fillRect(u - 2, v - 2, n + 4, n + 4)
      g.fillStyle = bit.color
      g.fillRect(u, v, n, n)
    }
  }
}
