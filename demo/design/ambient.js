{
  const bayer = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => v / 64)
  const small = document.createElement('canvas'), dither = document.createElement('canvas')
  dither.width = 98
  dither.height = 32
  const dg = dither.getContext('2d')
  for (let y = 0; y < 32; y++) for (let x = 0; x < 98; x++) if ((1 - x / 98) ** 1.5 > bayer[(y & 7) * 8 + (x & 7)]) dg.fillRect(x, y, 1, 1)
  DEMO.add({
    name: 'Ambient',
    css: `
.s .row { background: #0f0f13; overflow: hidden; }
.s .row:disabled:not(.own) { color: #8c8c96; }
.s .row::before { content: ''; position: absolute; z-index: -1; left: 0; top: 0; width: 392px; height: 128px; translate: calc((var(--p) - 1) * 384px) 0; background: color-mix(in srgb, var(--c) 17%, #0f0f13); mask: url(${dither.toDataURL()}) 0 0 / 100% 100%; image-rendering: pixelated; }
.s .row .ic { background: color-mix(in srgb, var(--c) 45%, #1a1a20); }
.s .row.can { background: color-mix(in srgb, var(--c) 22%, #0f0f13); }
.s .row.can::before { background: color-mix(in srgb, var(--c) 48%, #0f0f13); }
.s .row.can .ic { background: #fff; }
.s .row.can .lv { color: var(--text); }
.s .row.can { box-shadow: inset 4px 0 var(--c); }
.s .row.can:hover { background: color-mix(in srgb, var(--c) 48%, #0f0f13); }
.s .row.can:active { background: var(--c); }
.s .row.own .ic, .s .row.own .lv { color: var(--c); background-color: var(--c); }
.s .row.own .lv { background: none; }
.s .btn { background: #1a1a20; }
.s .btn:hover { background: #2a2a33; }
.s .btn:disabled { background: #0f0f13; }
`,
    background(g, w, h, f) {
      const b = DEMO.bitmaps[DEMO.state.board].canvas, W = small.width = Math.ceil(w / 4), H = small.height = Math.ceil(h / 4), sg = small.getContext('2d', { willReadFrequently: true })
      sg.imageSmoothingEnabled = false
      sg.globalCompositeOperation = 'lighter'
      for (const [blur, part] of [[14, 0.5], [44, 0.75]]) {
        sg.filter = `blur(${blur}px)`
        sg.globalAlpha = part
        sg.drawImage(b, f.x / 4, f.y / 4, f.w / 4, f.h / 4)
      }
      const out = sg.getImageData(0, 0, W, H), px = out.data
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4, k = px[i + 3] / 255 * 0.95, m = Math.max(px[i], px[i + 1], px[i + 2]) * k
        const s = m ? Math.floor(m / 14 + bayer[(y & 7) * 8 + (x & 7)]) * 14 / m * k : 0
        px[i] = 11 + px[i] * s
        px[i + 1] = 11 + px[i + 1] * s
        px[i + 2] = 14 + px[i + 2] * s
        px[i + 3] = 255
      }
      sg.filter = 'none'
      sg.putImageData(out, 0, 0)
      g.imageSmoothingEnabled = false
      g.drawImage(small, 0, 0, W * 4, H * 4)
      g.fillStyle = '#0b0b0e'
      g.fillRect(f.x - 8, f.y - 8, f.w + 16, f.h + 16)
    },
  })
}
