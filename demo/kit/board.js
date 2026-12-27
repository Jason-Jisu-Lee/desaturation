DEMO.board = (mount, bmp) => {
  const cv = mount.appendChild(document.createElement('canvas')), g = cv.getContext('2d'), MAX = 192, EDGE = 24
  let c = 0, fitC = 0, ox = 0, oy = 0, vw = 0, vh = 0, drag = null
  const gap = () => c >= 48 ? 4 : c >= 16 ? 2 : c >= 6 ? 1 : 0
  const hold = (o, size, view) => size <= view ? Math.floor((view - size) / 2) : Math.min(EDGE, Math.max(view - size - EDGE, o))
  const draw = () => {
    const s = gap()
    ox = hold(ox, bmp.w * c - s, vw)
    oy = hold(oy, bmp.h * c - s, vh)
    const x0 = Math.max(0, Math.floor(-ox / c)), x1 = Math.min(bmp.w, Math.ceil((vw - ox) / c)), y0 = Math.max(0, Math.floor(-oy / c)), y1 = Math.min(bmp.h, Math.ceil((vh - oy) / c))
    g.clearRect(0, 0, vw, vh)
    g.imageSmoothingEnabled = false
    if (x1 > x0 && y1 > y0) g.drawImage(bmp.canvas, x0, y0, x1 - x0, y1 - y0, ox + x0 * c, oy + y0 * c, (x1 - x0) * c, (y1 - y0) * c)
    for (let x = x0; s && x < x1; x++) g.clearRect(ox + (x + 1) * c - s, 0, s, vh)
    for (let y = y0; s && y < y1; y++) g.clearRect(0, oy + (y + 1) * c - s, vw, s)
    cv.style.cursor = bmp.w * c > vw || bmp.h * c > vh ? (drag ? 'grabbing' : 'grab') : ''
    DEMO.zoomed(Math.round(c / fitC * 100), c <= fitC, c >= MAX)
  }
  const zoom = (to, px = vw / 2, py = vh / 2) => {
    to = Math.max(fitC, Math.min(MAX, to))
    ox = Math.round(px - (px - ox) * to / c)
    oy = Math.round(py - (py - oy) * to / c)
    c = to
    draw()
  }
  const size = () => {
    const atFit = c === fitC
    vw = cv.width = mount.clientWidth
    vh = cv.height = mount.clientHeight
    const tight = Math.floor(Math.min((vw - 16) / bmp.w, (vh - 16) / bmp.h))
    fitC = Math.max(1, tight < 12 ? tight : Math.min(128, Math.round(tight * 0.86)))
    if (atFit || c < fitC) c = fitC
    draw()
  }
  const at = e => {
    const r = cv.getBoundingClientRect()
    return [(e.clientX - r.x) / DEMO.scale, (e.clientY - r.y) / DEMO.scale]
  }
  cv.addEventListener('wheel', e => {
    e.preventDefault()
    zoom(e.deltaY < 0 ? Math.max(c + 1, Math.round(c * 1.5)) : Math.min(c - 1, Math.round(c / 1.5)), ...at(e))
  }, { passive: false })
  cv.addEventListener('pointerdown', e => {
    drag = [e.clientX, e.clientY, ox, oy]
    cv.setPointerCapture(e.pointerId)
    draw()
  })
  cv.addEventListener('pointermove', e => {
    if (!drag) return
    ox = drag[2] + Math.round((e.clientX - drag[0]) / DEMO.scale)
    oy = drag[3] + Math.round((e.clientY - drag[1]) / DEMO.scale)
    draw()
  })
  for (const type of ['pointerup', 'pointercancel']) cv.addEventListener(type, () => {
    drag = null
    draw()
  })
  new ResizeObserver(size).observe(mount)
  size()
  return {
    in: () => zoom(Math.max(c + 1, Math.round(c * 1.5))),
    out: () => zoom(Math.min(c - 1, Math.round(c / 1.5))),
    fit: () => zoom(fitC),
    cell: () => c,
  }
}
