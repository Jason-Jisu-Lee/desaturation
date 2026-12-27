DEMO.short = n => n > 9999999 ? +(n / 1e6).toFixed(0) + 'M' : n > 999999 ? +(n / 1e6).toFixed(1) + 'M' : n > 99999 ? +(n / 1e3).toFixed(0) + 'k' : n > 9999 ? +(n / 1e3).toFixed(1) + 'k' : String(n)
DEMO.spots = { 3: [0, 2, 1], 10: [1, 8, 2], 500: [120, 380, 40] }
DEMO.bitmaps = {}
DEMO.load = () => Promise.all(Object.entries(DEMO.pictures).map(([key, p]) => new Promise(done => {
  const img = new Image()
  img.onload = () => {
    const side = key === '500' ? 500 : 0, w = side || p.w, h = side || p.h, [cx, cy, r] = DEMO.spots[key]
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = canvas.getContext('2d')
    g.imageSmoothingEnabled = false
    g.drawImage(img, 0, 0, w, h)
    g.fillStyle = '#000'
    let drained = 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.abs(x - cx) + Math.abs(y - cy) <= r) {
      g.fillRect(x, y, 1, 1)
      drained++
    }
    DEMO.bitmaps[key] = { canvas, w, h, drained, name: p.name, job: p.job }
    done()
  }
  img.src = 'data:image/png;base64,' + p.png
})))
DEMO.content = key => {
  const b = DEMO.bitmaps[key]
  return {
    hue: '12.4k',
    job: b.job,
    jobs: 46,
    name: b.name,
    w: b.w,
    h: b.h,
    drained: DEMO.short(b.drained),
    total: DEMO.short(b.w * b.h),
    order: 'Drain every pixel to black.',
    narration: 'Placeholder, placeholder, placeholder. Placeholder, placeholder.',
    upgrades: [
      { name: 'Hue per lap', level: 6, cost: '420', can: true },
      { name: 'Refresh rate', level: 4, cost: '1.2k', can: true },
      { name: 'Beams', level: 2, cost: '3.5k', can: true },
      { name: 'Autorun', owned: true },
      { name: 'Spread', level: 1, cost: '8k', can: true },
      { name: 'Reach', level: 0, cost: '15k', can: false },
      { name: 'Double lap', level: 0, cost: '40k', can: false },
    ],
  }
}
