DEMO.spots = { 3: [0, 2, 1], 10: [1, 8, 2], 200: [30, 170, 60] }
DEMO.bitmaps = {}
DEMO.bitmap = (key, w, h, draw) => {
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = canvas.getContext('2d'), [cx, cy, r] = DEMO.spots[key] ?? [0, 0, -1]
  const cells = new Uint8Array(w * h * 4)
  draw(g)
  g.fillStyle = '#000'
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const m = Math.abs(x - cx) + Math.abs(y - cy), i = (y * w + x) * 4
    if (m <= r) g.fillRect(x, y, 1, 1)
    cells[i] = m <= r ? 3 : 0
    cells[i + 1] = w > 1 ? Math.imul(Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263), 1274126177) >>> 24 : 0
  }
  DEMO.bitmaps[key] = { canvas, w, h, cells, rgba: g.getImageData(0, 0, w, h).data }
}
DEMO.running = (key, run) => {
  const { w, h, cells } = DEMO.bitmaps[key], [cx, cy, r] = DEMO.spots[key] ?? [0, 0, -1], far = run === 'all' ? w + h : r + Math.ceil(w / 40)
  for (let i = 0; i < w * h; i++) if (cells[i * 4] !== 3) cells[i * 4] = Math.abs(i % w - cx) + Math.abs((i / w | 0) - cy) <= far ? 1 : 0
}
DEMO.load = () => {
  DEMO.bitmap('1', 1, 1, g => {
    g.fillStyle = '#f04f78'
    g.fillRect(0, 0, 1, 1)
  })
  return Promise.all(Object.entries(DEMO.pictures).map(([key, p]) => new Promise(done => {
    const img = new Image()
    img.onload = () => done(DEMO.bitmap(key, p.w, p.h, g => g.drawImage(img, 0, 0)))
    img.src = 'data:image/png;base64,' + p.png
  })))
}
