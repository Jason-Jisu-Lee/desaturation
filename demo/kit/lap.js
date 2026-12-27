DEMO.pops = []
DEMO.blinks = []
DEMO.goal = [64, 86]
DEMO.even = v => Math.round(v / DEMO.px()) * DEMO.px()
DEMO.ease = t => 1 - (1 - t) ** 3
DEMO.span = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)))
{
  const LAP = 1.5, PER_SECOND = 8, was = new Float64Array(256)
  let board, now = 0, room = 0, held = 0, loose = 0, count = 0, groups
  const frame = () => {
    requestAnimationFrame(frame)
    const f = DEMO.frame, bmp = DEMO.bitmaps[DEMO.state.board]
    if (!DEMO.root || !f || !DEMO.theme) return
    const last = now
    now = performance.now() / 1000
    DEMO.drift()
    DEMO.back.draw(now % 3600)
    if (board !== DEMO.view) {
      board = DEMO.view
      groups = Array.from({ length: 256 }, () => [])
      count = held = loose = 0
      was.fill(-1)
      for (let i = 0; i < bmp.w * bmp.h; i++) if (bmp.cells[i * 4] === 1) count = groups[bmp.cells[i * 4 + 1]].push(i) && count + 1
    }
    const [w, h] = DEMO.size, wide = w - 440, c = f.w / bmp.w, done = []
    for (let b = 0; b < 256; b++) {
      const n = Math.floor(now % 3600 / LAP + b / 255), first = was[b] < 0
      if (was[b] === n) continue
      was[b] = n
      if (!first) for (const i of groups[b]) {
        const x = f.x + (i % bmp.w + 0.5) * c, y = f.y + (i / bmp.w | 0) * c
        if (x > 0 && x < wide && y >= 88 && y < h) done.push(i)
        else loose += DEMO.gain
      }
    }
    room = Math.min(3, room + Math.min(0.1, now - last) * PER_SECOND)
    held += done.length * DEMO.gain
    if (c >= 24) for (const i of done) DEMO.blinks.push({ i, at: now })
    const picks = Math.min(Math.floor(room), done.length), seen = Math.min(count, wide * (h - 88) / (c * c))
    room -= picks
    for (let k = picks; k > 0; k--) {
      const i = done.splice(Math.random() * done.length | 0, 1)[0], n = Math.round(held / k)
      held -= n
      DEMO.pops.push(DEMO.spark(i, n, now, [...bmp.rgba.slice(i * 4, i * 4 + 3)], c, Math.max(3, Math.round(8 / Math.sqrt(Math.max(1, seen / LAP))))))
    }
    let paid = 0
    for (const p of DEMO.pops) {
      p.s = Math.max(0, DEMO.tick(now) - DEMO.tick(p.at))
      p.x = f.x + (p.i % bmp.w + 0.5) * c
      p.y = f.y + (p.i / bmp.w | 0) * c
      if (!p.paid && p.s >= DEMO.spark.land) paid += p.paid = p.n
    }
    if (paid || loose && Math.floor(now * 8) !== Math.floor(last * 8)) {
      DEMO.earn(paid + loose)
      loose = 0
    }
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
