DEMO.pops = []
DEMO.fx = {}
DEMO.beam = ['#fff', '#ff5278', '#ff9933', '#f2d43c', '#4fd67d', '#3cc4e0', '#5a7df2', '#a85cf0']
DEMO.ease = t => 1 - (1 - t) ** 3
DEMO.even = v => Math.round(v / 2) * 2
DEMO.reach = p => Math.min(72, p.c * 0.36)
DEMO.span = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)))
DEMO.say = (g, p, x, y, alpha) => {
  const text = '+' + DEMO.short(p.n)
  g.font = `${p.c >= 150 ? 56 : 37.3333}px "Jersey 10"`
  x = DEMO.even(x - g.measureText(text).width / 2)
  y = DEMO.even(y)
  g.globalAlpha = Math.ceil(alpha * 4) / 4
  g.fillStyle = DEMO.theme.bg
  for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2], [0, 4], [2, 4], [-2, 4]]) g.fillText(text, x + i, y + j)
  g.fillStyle = DEMO.theme.text
  g.fillText(text, x, y)
  g.globalAlpha = 1
}
DEMO.box = (g, x, y, w, h, line) => {
  g.fillRect(x, y, w, line)
  g.fillRect(x, y + h - line, w, line)
  g.fillRect(x, y + line, line, h - line * 2)
  g.fillRect(x + w - line, y + line, line, h - line * 2)
}
DEMO.bit = (g, x, y, size, color, alpha = 1) => {
  x = DEMO.even(x - size / 2)
  y = DEMO.even(y - size / 2)
  g.globalAlpha = alpha
  g.fillStyle = DEMO.theme.bg
  g.fillRect(x - 2, y - 2, size + 4, size + 4)
  g.fillStyle = color
  g.fillRect(x, y, size, size)
  g.globalAlpha = 1
}
DEMO.route = (p, e, bend = 0, x0 = p.x + p.c / 2, y0 = p.y) => {
  const [x1, y1] = DEMO.goal, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, b = Math.sin(e * Math.PI) * bend
  return [x0 + dx * e - dy / L * b, y0 + dy * e + dx / L * b]
}
{
  let board, seen = []
  const frame = () => {
    requestAnimationFrame(frame)
    const f = DEMO.frame, bmp = DEMO.bitmaps[DEMO.state.board]
    if (!DEMO.root || !f || !DEMO.theme) return
    const now = performance.now() / 1000, t = now % 3600, lap = DEMO.laps[DEMO.state.lap], fly = DEMO.flies[DEMO.state.fly], c = f.w / bmp.w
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
      }
      s.n = n
    }
    const g = DEMO.root.querySelector('canvas.fx').getContext('2d'), [w, h] = DEMO.size
    g.clearRect(0, 0, w, h)
    DEMO.goal = [24 + DEMO.root.querySelector('[data-hue]').offsetWidth / 2, 44]
    for (const p of DEMO.pops) {
      Object.assign(p, { x: f.x + p.cell.x * c, y: f.y + p.cell.y * c, c, s: now - p.at })
      if (!p.paid && p.s >= fly.land) {
        p.paid = true
        DEMO.earn(p.n)
      }
    }
    DEMO.pops = DEMO.pops.filter(p => p.s < Math.max(0.9, fly.life))
    if (c < 24) return
    g.save()
    g.beginPath()
    g.rect(0, 0, w - 440, h)
    g.clip()
    for (const p of DEMO.pops) if (p.s < 0.9) for (const part of lap.parts) {
      DEMO.fx[part](g, p, p.s / 0.9)
      g.globalAlpha = 1
    }
    g.restore()
    for (const p of DEMO.pops) if (p.s < fly.life) fly.draw(g, p, p.s)
    for (const p of DEMO.pops) {
      const k = p.s / 0.9
      if (!fly.number && k < 1) DEMO.say(g, p, p.x + p.c / 2, p.y - 6 - DEMO.ease(Math.min(1, k / 0.7)) * (DEMO.reach(p) + 8), k < 0.65 ? 1 : (1 - k) / 0.35)
    }
  }
  requestAnimationFrame(frame)
}
