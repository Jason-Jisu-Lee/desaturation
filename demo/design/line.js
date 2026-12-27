DEMO.add({
  name: 'Line',
  css: `
.rows { gap: 0; padding: 0 0 0 2px; }
.s .row { padding: 0 24px; border-bottom: 2px solid #1e1e25; }
.s .row::before { content: ''; position: absolute; left: 0; bottom: -2px; width: calc(var(--p) * 100%); height: 2px; background: #6c6c76; }
.s .row .ic { background: currentColor; }
.s .row.can::before { background: var(--text); }
.s .row.can::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--text); }
.s .row.can:hover { background: #17171c; }
.s .row.can:active { background: var(--text); color: var(--bg); }
.s .row.can:active .lv { color: inherit; }
.s .row.own { color: var(--dim); }
.s .btn, .s .btn:disabled { background: none; clip-path: none; padding: 0 10px; }
.s .btn { color: var(--dim); }
.s .btn:hover { color: var(--text); box-shadow: inset 0 -2px var(--text); }
.s .btn:active { background: var(--text); color: var(--bg); }
.s .btn:disabled { color: #3a3a44; box-shadow: none; }
`,
  background(g, w, h, f) {
    const box = (x, y, bw, bh, color) => {
      g.fillStyle = color
      g.fillRect(x, y, bw, bh)
    }
    box(0, 0, w, h, '#0b0b0e')
    box(0, 86, w, 2, '#1e1e25')
    box(w - 440, 0, 2, h, '#1e1e25')
    const b = DEMO.bitmaps[DEMO.state.board], c = f.w / b.w, x0 = f.x - 24, y0 = f.y - 24, x1 = f.x + f.w + 24, y1 = f.y + f.h + 24
    g.save()
    g.beginPath()
    g.rect(0, 88, w - 440, h - 88)
    g.clip()
    for (let i = 0; i <= b.w; i++) for (const y of [y0, y1 - 10]) box(Math.min(f.x + i * c, f.x + f.w - 2), y, 2, 10, '#3a3a44')
    for (let i = 0; i <= b.h; i++) for (const x of [x0, x1 - 10]) box(x, Math.min(f.y + i * c, f.y + f.h - 2), 10, 2, '#3a3a44')
    for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      box(sx > 0 ? x : x - 18, sy > 0 ? y : y - 2, 18, 2, '#ecebe6')
      box(sx > 0 ? x : x - 2, sy > 0 ? y : y - 18, 2, 18, '#ecebe6')
    }
    g.restore()
  },
})
