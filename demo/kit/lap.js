DEMO.pops = []
DEMO.blinks = []
DEMO.goal = [64, 86]
DEMO.even = v => Math.round(v / 2) * 2
DEMO.ease = t => 1 - (1 - t) ** 3
DEMO.span = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)))
{
  const LAP = 1.5, was = new Float64Array(256)
  let board, groups
  const frame = () => {
    requestAnimationFrame(frame)
    const f = DEMO.frame, bmp = DEMO.bitmaps[DEMO.state.board]
    if (!DEMO.root || !f || !DEMO.theme) return
    const now = performance.now() / 1000, [w, h] = DEMO.size, wide = w - 440, c = f.w / bmp.w
    let paid = 0
    DEMO.back.draw(now % 3600)
    if (board !== DEMO.view) {
      board = DEMO.view
      groups = Array.from({ length: 256 }, () => [])
      was.fill(-1)
      for (let i = 0; i < bmp.w * bmp.h; i++) if (bmp.cells[i * 4] === 1) groups[bmp.cells[i * 4 + 1]].push(i)
    }
    for (let b = 0; b < 256; b++) {
      const n = Math.floor(now % 3600 / LAP + b / 255), first = was[b] < 0
      if (was[b] === n) continue
      was[b] = n
      if (!first) for (const i of groups[b]) {
        const x = f.x + (i % bmp.w + 0.5) * c, y = f.y + (i / bmp.w | 0) * c
        if (x <= 0 || x >= wide || y < 88 || y >= h) {
          paid += DEMO.gain
          continue
        }
        DEMO.blinks.push({ i, at: now })
        DEMO.pops.push(DEMO.spark(i, DEMO.gain, now, bmp.rgba.subarray(i * 4, i * 4 + 3), c))
      }
    }
    for (const p of DEMO.pops) {
      p.s = now - p.at
      p.x = f.x + (p.i % bmp.w + 0.5) * c
      p.y = f.y + (p.i / bmp.w | 0) * c
      if (p.s >= DEMO.spark.land) paid += p.n
    }
    if (paid) DEMO.earn(paid)
    const g = DEMO.root.querySelector('canvas.fx').getContext('2d')
    g.clearRect(0, 0, w, h)
    DEMO.blinks = DEMO.blinks.filter(b => now - b.at < DEMO.flash.life)
    DEMO.flash(g, DEMO.blinks, now, f, bmp.w, c, wide)
    DEMO.pops = DEMO.pops.filter(p => p.s < DEMO.spark.land)
    for (const p of DEMO.pops) DEMO.spark.draw(g, p)
    for (const p of DEMO.pops) DEMO.number(g, p)
  }
  requestAnimationFrame(frame)
}
