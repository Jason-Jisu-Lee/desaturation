DEMO.number = (g, p) => {
  const text = '+' + DEMO.short(p.n), k = p.s / DEMO.spark.land
  g.font = `${p.c >= 150 ? 56 : 37.3333}px "Jersey 10"`
  const x = DEMO.even(p.x - g.measureText(text).width / 2), y = DEMO.even(p.y - 8 - DEMO.ease(Math.min(1, k * 2)) * (p.c >= 150 ? 56 : 28))
  g.globalAlpha = k < 0.7 ? 1 : k < 0.85 ? 0.6 : 0.3
  g.fillStyle = DEMO.theme.bg
  for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2], [0, 4], [2, 4], [-2, 4]]) g.fillText(text, x + i, y + j)
  g.fillStyle = DEMO.theme.text
  g.fillText(text, x, y)
  g.globalAlpha = 1
}
