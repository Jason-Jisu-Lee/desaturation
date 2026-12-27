const DEMO = {
  layouts: [],
  state: { layout: '', board: '10', screen: 'fill', grid: 'now', beam: '1', bar: true },
  scale: 1,
  add(o) {
    this.layouts.push(o)
  },
  rand(seed) {
    let a = seed >>> 0
    return () => {
      a = a + 0x6D2B79F5 | 0
      let t = Math.imul(a ^ a >>> 15, 1 | a)
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
      return ((t ^ t >>> 14) >>> 0) / 4294967296
    }
  },
  paint() {
    const o = this.now, root = this.root
    if (!o?.background || !root) return
    const el = document.getElementById('screen'), cv = root.querySelector('canvas.bg') ?? root.insertBefore(Object.assign(document.createElement('canvas'), { className: 'bg' }), root.firstChild)
    cv.width = el.offsetWidth
    cv.height = el.offsetHeight
    o.background(cv.getContext('2d'), cv.width, cv.height, this.rand(7))
  },
  show() {
    const o = this.now = this.layouts.find(l => l.id === this.state.layout) ?? this.layouts[0], el = document.getElementById('screen')
    if (!o) return
    const d = this.data = this.content(this.state.board), bmp = this.bitmaps[this.state.board]
    this.framed = null
    document.getElementById('layout-css').textContent = o.css
    el.innerHTML = `<div class="screen ${o.id}">${o.html(d)}</div>`
    this.root = el.firstChild
    this.paint()
    const mount = this.root.querySelector('[data-board]')
    this.view = mount && this.board(mount, bmp, this.cells(this.state.board, bmp))
    o.ready?.(this.root, d)
    this.snap()
  },
  zoomed(percent, atMin, atMax) {
    const root = this.root
    if (!root) return
    for (const el of root.querySelectorAll('[data-zoom-text]')) el.textContent = percent + '%'
    for (const el of root.querySelectorAll('[data-zoom="out"]')) el.disabled = atMin
    for (const el of root.querySelectorAll('[data-zoom="in"]')) el.disabled = atMax
    for (const el of root.querySelectorAll('[data-zoom="fit"]')) el.disabled = atMin
  },
}
document.head.appendChild(Object.assign(document.createElement('style'), { id: 'layout-css' }))
document.getElementById('screen').addEventListener('click', e => {
  const b = e.target.closest('[data-zoom]')
  if (b && DEMO.view) DEMO.view[b.dataset.zoom]()
})
