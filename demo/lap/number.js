{
  const made = new Map()
  const make = (text, size) => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), font = `${size}px "Jersey 10"`
    g.font = font
    cv.width = Math.ceil(g.measureText(text).width) + 4
    cv.height = size
    g.font = font
    g.fillStyle = DEMO.theme.bg
    for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2], [0, 4], [2, 4], [-2, 4]]) g.fillText(text, 2 + i, DEMO.even(size * 0.8) + j)
    g.fillStyle = DEMO.theme.text
    g.fillText(text, 2, DEMO.even(size * 0.8))
    return cv
  }
  DEMO.number = (g, p) => {
    const big = p.c >= 150, size = big ? 56 : 37.3333, key = p.n + DEMO.theme.bg + big, k = p.s / DEMO.spark.land
    if (made.size > 200) made.clear()
    if (!made.has(key)) made.set(key, make('+' + DEMO.short(p.n), size))
    const cv = made.get(key)
    g.globalAlpha = k < 0.7 ? 1 : k < 0.85 ? 0.6 : 0.3
    g.drawImage(cv, DEMO.even(p.x - cv.width / 2), DEMO.even(p.y - 8 - DEMO.ease(Math.min(1, k * 2)) * (big ? 56 : 28)) - DEMO.even(size * 0.8))
    g.globalAlpha = 1
  }
}
