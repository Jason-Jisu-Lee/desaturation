DEMO.add({
  name: 'Charge',
  css: `
.rows { gap: 10px; }
.s .row { background: #17171c; color: var(--c); overflow: hidden; }
.s .row:disabled { color: color-mix(in srgb, var(--c) 62%, #6c6c76); }
.s .row::before { content: ''; position: absolute; z-index: -1; inset: 0; width: calc(var(--p) * 100%); background: color-mix(in srgb, var(--c) 24%, #101014); }
.s .row .ic { background: currentColor; }
.s .row .lv { color: inherit; }
.s .row.can { color: #0b0b0e; background: var(--c); }
.s .row.can::before { background: var(--c); }
.s .row.can:hover::before { background: color-mix(in srgb, var(--c) 80%, #fff); }
.s .row.can:active::before { background: #fff; }
.s .row.own { color: var(--c); }
.s .btn { background: none; box-shadow: inset 0 0 0 2px #3a3a44; clip-path: none; }
.s .btn:hover { background: #2a2a33; }
.s .btn:active { background: var(--text); }
.s .btn:disabled { background: none; box-shadow: inset 0 0 0 2px #1e1e25; }
`,
  background(g, w, h, f) {
    g.fillStyle = '#0b0b0e'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#131317'
    for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1)
    g.fillStyle = '#0b0b0e'
    g.fillRect(f.x - 10, f.y - 10, f.w + 20, f.h + 20)
  },
})
