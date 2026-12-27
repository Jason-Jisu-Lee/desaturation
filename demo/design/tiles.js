DEMO.add({
  name: 'Tiles',
  css: `
.rows { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 20px 16px; align-content: start; }
.s .row { height: 190px; grid-template: 84px 28px 28px / 1fr auto; column-gap: 0; row-gap: 2px; padding: 0 10px; background: #131318; white-space: nowrap; clip-path: var(--cut); }
.low .s .row { height: 138px; grid-template-rows: 74px 28px 28px; row-gap: 0; }
.s .row .ic { grid-area: 1 / 1 / 2 / 3; justify-self: center; align-self: start; width: 72px; height: 72px; background: linear-gradient(to top, var(--c) calc(var(--p) * 100%), #2a2a33 calc(var(--p) * 100%)); }
.s .row .name { grid-area: 2 / 1 / 3 / 3; }
.s .row .lv { grid-area: 3 / 1; }
.s .row .cost { grid-area: 3 / 2; }
.s .row.can .lv { color: color-mix(in srgb, var(--c) 45%, var(--text)); }
.s .row.can::before { content: ''; position: absolute; z-index: -1; inset: 4px; background: #17171c; }
.s .row.can { background: var(--c); }
.s .row.can:hover::before { background: color-mix(in srgb, var(--c) 26%, #17171c); }
.s .row.can:active::before { background: var(--c); }
.s .row.own .lv { color: var(--c); }
`,
  background(g, w, h, f) {
    ['#0b0b0e', '#0e0e12', '#121216', '#16161b', '#1b1b21'].forEach((color, i) => {
      const m = i ? 24 + (4 - i) * (28 + (4 - i) * 14) : 9999
      g.fillStyle = color
      g.fillRect(f.x - m, f.y - m, f.w + m * 2, f.h + m * 2)
    })
    g.fillStyle = '#0b0b0e'
    g.fillRect(0, 0, w, 88)
    g.fillRect(w - 440, 0, 440, h)
    g.fillRect(f.x - 8, f.y - 8, f.w + 16, f.h + 16)
  },
})
