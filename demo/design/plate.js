DEMO.add({
  name: 'Plate',
  css: `
.wallet { padding: 0 20px 0 16px; background: #050507; box-shadow: inset 0 4px #000, inset 4px 0 #0b0b0e, inset -4px 0 #1e1e25, inset 0 -4px #2a2a33; }
.s .btn, .s .btn:disabled { clip-path: none; background: #2a2a33; box-shadow: inset 0 4px #3a3a44, inset 0 -4px #1e1e25, 0 0 0 4px #050507; }
.s .btn:hover { background: #3a3a44; }
.s .btn:active { background: #1e1e25; color: var(--text); box-shadow: inset 0 4px #121216, 0 0 0 4px #050507; }
.zoom { gap: 16px; }
.s .row { background: #050507; box-shadow: inset 0 4px #000, inset 4px 0 #0b0b0e, inset -4px 0 #1e1e25, inset 0 -4px #2a2a33; }
.s .row .ic { background: #3a3a44; }
.s .row.can::before { content: ''; position: absolute; z-index: -1; inset: 6px; background: #2a2a33; box-shadow: inset 0 4px #44444f, inset 4px 0 #34343e, inset 0 -4px #1b1b21, inset -4px 0 #202027; }
.s .row.can:hover::before { background: #3a3a44; }
.s .row.can:active::before { background: #1e1e25; box-shadow: inset 0 4px #121216; }
.s .row.can .ic, .s .row.own .ic { background: var(--c); }
.s .row.own .lv { color: var(--c); }
`,
  background(g, w, h, f) {
    const box = (x, y, bw, bh, color) => {
      g.fillStyle = color
      g.fillRect(x, y, bw, bh)
    }
    box(0, 0, w, h, '#17171c')
    const x = 24, y = 88, bw = w - 440 - 24, bh = h - 88 - 16
    box(x, y, bw, bh, '#2a2a33')
    box(x, y, bw - 4, bh - 4, '#1e1e25')
    box(x, y, bw - 4, bh - 4, '#0b0b0e')
    box(x + 4, y + 4, bw - 8, bh - 8, '#08080a')
    const c = f.w / DEMO.bitmaps[DEMO.state.board].w, wall = c > 150 ? 8 : 4
    g.save()
    g.beginPath()
    g.rect(x + 4, y + 4, bw - 8, bh - 8)
    g.clip()
    for (let j = f.y - Math.ceil((f.y - y) / c) * c; j < y + bh; j += c) for (let i = f.x - Math.ceil((f.x - x) / c) * c; i < x + bw; i += c) {
      box(i, j, c, c, '#101014')
      box(i + 4, j + 4, c - 8, c - 8, '#16161b')
      box(i + 4, j + 4, c - 8 - wall, c - 8 - wall, '#050507')
      box(i + 4 + wall, j + 4 + wall, c - 8 - wall * 2, c - 8 - wall * 2, '#0a0a0d')
    }
    g.restore()
    box(x, y, bw, 4, '#000')
    box(f.x - 12, f.y - 12, f.w + 24, f.h + 24, '#1e1e25')
    box(f.x - 12, f.y - 12, f.w + 24, 4, '#3a3a44')
    box(f.x - 12, f.y - 12, 4, f.h + 24, '#2a2a33')
    box(f.x - 12, f.y + f.h + 8, f.w + 24, 4, '#0b0b0e')
    box(f.x - 8, f.y - 8, f.w + 16, f.h + 16, '#17171c')
  },
})
