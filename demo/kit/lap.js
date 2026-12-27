DEMO.pops = []
DEMO.ease = t => 1 - (1 - t) ** 3
DEMO.even = v => Math.round(v / 2) * 2
DEMO.say = (g, pop, x, y, alpha) => {
  const text = '+' + DEMO.short(pop.n)
  g.font = `${pop.c >= 150 ? 56 : 37.3333}px "Jersey 10"`
  g.textBaseline = 'alphabetic'
  x = DEMO.even(x - g.measureText(text).width / 2)
  y = DEMO.even(y)
  g.globalAlpha = Math.ceil(alpha * 4) / 4
  g.fillStyle = DEMO.theme.bg
  for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2], [0, 4], [2, 4], [-2, 4]]) g.fillText(text, x + i, y + j)
  g.fillStyle = DEMO.theme.text
  g.fillText(text, x, y)
  g.globalAlpha = 1
}
DEMO.rise = (g, pop, t) => DEMO.say(g, pop, pop.x + pop.c / 2, pop.y + 10 - DEMO.ease(t) * Math.min(56, pop.c * 0.6), t < 0.6 ? 1 : (1 - t) / 0.4)
DEMO.box = (g, x, y, w, h, line) => {
  g.fillRect(x, y, w, line)
  g.fillRect(x, y + h - line, w, line)
  g.fillRect(x, y + line, line, h - line * 2)
  g.fillRect(x + w - line, y + line, line, h - line * 2)
}
{
  let board, seen = []
  const frame = ms => {
    requestAnimationFrame(frame)
    const f = DEMO.frame, bmp = DEMO.bitmaps[DEMO.state.board]
    if (!DEMO.root || !f || !DEMO.theme) return
    const now = performance.now() / 1000, t = now % 3600, lap = DEMO.laps[DEMO.state.lap], c = f.w / bmp.w
    DEMO.back.draw(t)
    if (board !== DEMO.view) {
      board = DEMO.view
      seen = []
      DEMO.pops = []
      for (let i = 0; i < bmp.w * bmp.h; i++) if (bmp.cells[i * 4] === 1) seen.push({ i, x: i % bmp.w, y: i / bmp.w | 0, phase: bmp.cells[i * 4 + 1] / 255 })
    }
    for (const s of seen) {
      const n = Math.floor(t / 1.5 + s.phase)
      if (s.n !== undefined && s.n !== n) {
        const rgb = bmp.rgba.slice(s.i * 4, s.i * 4 + 3)
        DEMO.pops.push({ cell: s, at: now, n: DEMO.gain, color: Math.max(...rgb) < 110 ? DEMO.theme.accent : `rgb(${rgb.join()})`, seed: n * 7 + s.i })
        if (!lap.late) DEMO.earn(DEMO.gain)
      }
      s.n = n
    }
    const g = DEMO.root.querySelector('canvas.fx').getContext('2d'), [w, h] = DEMO.size
    g.clearRect(0, 0, w, h)
    g.save()
    if (!lap.late) {
      g.beginPath()
      g.rect(0, 0, w - 440, h)
      g.clip()
    }
    DEMO.pops = DEMO.pops.filter(p => {
      const k = (now - p.at) / lap.life
      if (k >= 1) {
        if (lap.late) DEMO.earn(p.n)
        return false
      }
      if (c < 24) return true
      lap.draw(g, Object.assign(p, { x: f.x + p.cell.x * c, y: f.y + p.cell.y * c, c }), k)
      return true
    })
    g.restore()
  }
  requestAnimationFrame(frame)
}
