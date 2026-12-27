{
  let lit = []
  const path = (x, y, tx, ty, bend) => {
    const out = [], sy = Math.sign(ty - y)
    while (x < tx) {
      out.push([x, y])
      if (x >= bend && y !== ty) y += sy * 4
      x += 4
    }
    return out
  }
  const draw = (g, line, color) => {
    g.fillStyle = color
    line.forEach(([x, y], i) => {
      g.fillRect(x, y, 4, 4)
      const n = line[i + 1]
      if (n && n[1] !== y) g.fillRect(x, n[1], 4, 4)
    })
  }
  const via = (g, x, y, color) => {
    g.fillStyle = color
    g.fillRect(x - 4, y - 4, 12, 12)
    g.fillStyle = '#08100f'
    g.fillRect(x, y, 4, 4)
  }
  DEMO.add({
    name: 'Circuit',
    css: `
.s .row { background: #111a19; box-shadow: inset 0 0 0 2px #1d2b29; }
.s .row::before { content: ''; position: absolute; left: -8px; top: calc(50% - 12px); width: 16px; height: 24px; background: #2b3f3c; }
.s .row .ic { background: #35504c; }
.s .row:disabled:not(.own) { color: #6a807c; }
.s .row.can { background: #16302b; box-shadow: inset 0 0 0 2px #2f6b5e; }
.s .row.can .ic, .s .row.own .ic, .s .row.lit::before { background: var(--c); }
.s .row.can:hover { background: #1f443d; }
.s .row.can:active { background: #30e1b9; color: #08100f; }
.s .row.own .lv { color: var(--c); }
.s .btn { background: #1d2b29; }
.s .btn:hover { background: #2b3f3c; }
.s .btn:disabled { background: #111a19; color: #4a5e5a; }
.wallet p:last-child, .zoom p, .lv { color: #8fa8a3; }
.rows { gap: 12px; }
`,
    background(g, w, h, f) {
      g.fillStyle = '#08100f'
      g.fillRect(0, 0, w, h)
      g.save()
      g.beginPath()
      g.rect(0, 88, w - 416, h - 88)
      g.clip()
      const right = f.x + f.w + 16, snap = v => Math.round(v / 4) * 4, copper = '#14221f'
      for (let i = 0; i < 7; i++) {
        const y = snap(f.y + f.h * (i + 0.5) / 7), x = snap(f.x + f.w * (i + 0.5) / 7), far = snap(60 + (i * 53) % 90)
        draw(g, path(-4, snap(y + (i - 3) * 36), f.x - 16, y, snap(f.x - 76 - Math.abs(i - 3) * 36)), copper)
        for (const [from, dir] of [[f.y - 20, -1], [f.y + f.h + 16, 1]]) {
          for (let s = 0; s < far; s += 4) {
            g.fillStyle = copper
            g.fillRect(x, from + s * dir, 4, 4)
          }
          via(g, x, from + far * dir, '#1d2b29')
        }
      }
      lit = []
      const rows = [...DEMO.root.querySelectorAll('.row')], box = DEMO.root.getBoundingClientRect()
      rows.forEach((el, i) => {
        const r = el.getBoundingClientRect(), u = DEMO.ups[el.dataset.up], ty = snap((r.y - box.y + r.height / 2) / DEMO.scale) - 4
        const y = snap(f.y + f.h * (i + 0.5) / rows.length), end = w - 420, run = Math.abs(ty - y), rank = ty < y ? i : rows.length - 1 - i
        const line = path(snap(right), y, end, ty, end - 60 - run - rank * 16)
        const last = line.at(-1)
        for (let q = last?.[1] ?? ty; q !== ty; q += Math.sign(ty - q) * 4) line.push([end - 4, q])
        el.classList.toggle('lit', u.level > 0)
        draw(g, line, u.level ? `color-mix(in srgb, ${u.color} 45%, #08100f)` : '#1d2b29')
        if (u.level) lit.push([line.filter(p => p[0] > right), u.color, u.level])
      })
      g.restore()
      g.fillStyle = '#35504c'
      const pins = Math.max(5, Math.floor(f.w / 32))
      for (let i = 0; i < pins; i++) {
        const x = snap(f.x + f.w * (i + 0.5) / pins) - 4, y = snap(f.y + f.h * (i + 0.5) / pins) - 4
        g.fillRect(x, f.y - 24, 8, f.h + 48)
        g.fillRect(f.x - 24, y, f.w + 48, 8)
      }
      g.fillStyle = '#1d2b29'
      g.fillRect(f.x - 16, f.y - 16, f.w + 32, f.h + 32)
      g.fillStyle = '#17171c'
      g.fillRect(f.x - 12, f.y - 12, f.w + 24, f.h + 24)
    },
    live(g, t) {
      g.clearRect(0, 0, g.canvas.width, g.canvas.height)
      for (const [line, color, n] of lit) for (let k = 0; k < Math.min(n, 3); k++) {
        const at = Math.floor((t / 1.5 + k / Math.min(n, 3)) % 1 * line.length)
        for (let q = 0; q < 6; q++) {
          const p = line[at - q]
          if (!p) continue
          g.globalAlpha = 1 - q / 6
          g.fillStyle = q ? color : '#fff'
          g.fillRect(p[0], p[1], 4, 4)
        }
      }
      g.globalAlpha = 1
    },
  })
}
