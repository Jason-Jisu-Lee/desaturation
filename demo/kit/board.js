{
  const cv = document.createElement('canvas'), MAX = 256, EDGE = 24, calm = matchMedia('(prefers-reduced-motion: reduce)')
  let paint, v, drag = null, raf = 0
  const hold = (o, lead, size, view) => (size <= view ? Math.floor((view - size) / 2) : Math.min(EDGE, Math.max(view - size - EDGE, o + lead))) - lead
  const point = e => {
    const r = cv.getBoundingClientRect()
    return [(e.clientX - r.x) / DEMO.scale, (e.clientY - r.y) / DEMO.scale]
  }
  cv.addEventListener('wheel', e => {
    e.preventDefault()
    v.zoom(v.next(e.deltaY < 0), ...point(e))
  }, { passive: false })
  cv.addEventListener('pointerdown', e => {
    drag = [e.clientX, e.clientY, v.ox, v.oy]
    cv.setPointerCapture(e.pointerId)
    v.place()
  })
  cv.addEventListener('pointermove', e => {
    if (!drag) return
    v.ox = drag[2] + Math.round((e.clientX - drag[0]) / DEMO.scale)
    v.oy = drag[3] + Math.round((e.clientY - drag[1]) / DEMO.scale)
    v.place()
  })
  for (const type of ['pointerup', 'pointercancel']) cv.addEventListener(type, () => {
    drag = null
    v.place()
  })
  DEMO.board = (mount, bmp, cells) => {
    paint ??= DEMO.painter(cv)
    v?.watch.disconnect()
    mount.appendChild(cv)
    paint.board(bmp.canvas, cells, bmp.w, bmp.h)
    let c = 0, q = 1, fitC = 0, vw = 0, vh = 0, st
    const snap = n => DEMO.state.feel === 'one' && n >= 4 ? n & ~3 : n
    const frame = () => {
      const beam = 1
      paint.draw(me.ox, me.oy, c, q, st, beam, calm.matches ? 0 : DEMO.tick(performance.now() / 1000) % 3600)
      raf = beam && st.ring && !calm.matches && v === me ? requestAnimationFrame(frame) : 0
    }
    const me = v = {
      ox: 0,
      oy: 0,
      next: up => up ? Math.max(c + 4, Math.round(c * 1.5)) : Math.min(c - 1, Math.round(c / 1.5)),
      place() {
        q = DEMO.state.feel === 'one' && c >= 4 ? 4 : 1
        st = DEMO.stamps('socket', c / q)
        const [a, b] = st.inset, w = bmp.w * c - a - b, h = bmp.h * c - a - b
        me.ox = Math.floor(hold(me.ox, a, w, vw) / q) * q
        me.oy = Math.floor(hold(me.oy, a, h, vh) / q) * q
        cv.style.cursor = bmp.w * c > vw || bmp.h * c > vh ? (drag ? 'grabbing' : 'grab') : ''
        DEMO.zoomed(Math.round(c / fitC * 100), c <= fitC, c >= MAX)
        DEMO.framed?.(me.ox + a, me.oy + a, w, h)
        cancelAnimationFrame(raf)
        frame()
      },
      zoom(to, px = vw / 2, py = vh / 2) {
        to = snap(Math.max(fitC, Math.min(MAX, to)))
        me.ox = Math.round(px - (px - me.ox) * to / c)
        me.oy = Math.round(py - (py - me.oy) * to / c)
        c = to
        me.place()
      },
      watch: new ResizeObserver(() => size()),
    }
    const size = () => {
      const atFit = c === fitC
      vw = cv.width = mount.clientWidth
      vh = cv.height = mount.clientHeight
      const tight = Math.floor(Math.min((vw - 16) / bmp.w, (vh - 16) / bmp.h))
      fitC = snap(Math.max(1, tight < 12 ? tight : Math.min(bmp.w > 1 ? 192 : 256, Math.round(tight * 0.86))))
      if (atFit || c < fitC) c = fitC
      me.place()
    }
    me.watch.observe(mount)
    size()
    return {
      inks(tint) {
        paint.inks(tint)
        if (!raf) frame()
      },
      in: () => me.zoom(me.next(true)),
      out: () => me.zoom(me.next(false)),
      fit: () => me.zoom(fitC),
      cell: () => c,
    }
  }
}
