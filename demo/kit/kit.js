const DEMO = {
  themes: [],
  panels: [],
  sparks: [],
  sizes: ['Small', 'Medium', 'Large'],
  state: { theme: 0, panel: 0, spark: 5, size: 1, run: 'some', board: '1', bar: true },
  scale: 1,
  fit() {
    const view = document.getElementById('view'), el = document.getElementById('screen'), d = devicePixelRatio, r = view.getBoundingClientRect()
    const W = Math.floor(r.width * d + 1e-3), H = Math.floor(r.height * d + 1e-3)
    let k = Math.max(1, Math.round(Math.min(W / 1920, H / 1080)))
    if (W / k < 1200 || H / k < 600) k = Math.min(W / 1200, H / 600)
    this.scale = k / d
    this.size = [Math.floor(W / k), Math.floor(H / k)]
    el.style.width = this.size[0] + 'px'
    el.style.height = this.size[1] + 'px'
    el.classList.toggle('low', H / k < 900)
    el.style.transform = `scale(${k / d})`
    const fx = this.root?.querySelector('canvas.fx')
    if (fx) [fx.width, fx.height] = this.size
    this.back.size(...this.size)
  },
  framed(x, y, w, h) {
    this.frame = { x, y: y + 88, w, h }
  },
  look() {
    const t = this.theme = this.themes[this.state.theme], el = document.getElementById('screen')
    for (const k of ['bg', 'text', 'dim', 'off', 'line', 'accent']) el.style.setProperty('--' + k, t[k])
    el.style.setProperty('--panel', `color-mix(in srgb, ${t.bg} 88%, transparent)`)
    document.getElementById('panel-css').textContent = this.panels[this.state.panel].css
    this.back.use(t)
    this.view?.inks(t.tint)
    this.pops = []
    this.blinks = []
  },
  show() {
    const el = document.getElementById('screen'), bmp = this.bitmaps[this.state.board]
    this.root = this.frame = null
    this.running(this.state.board, this.state.run)
    el.innerHTML = `<div class="s">
<div class="top"><p data-hue></p>
<div class="zoom${bmp.w > 1 ? '' : ' none'}"><p data-zoom-text></p><button class="btn" data-zoom="out">-</button><button class="btn" data-zoom="in">+</button><button class="btn" data-zoom="fit">Fit</button></div></div>
<div class="top end"><button class="btn">Menu</button></div>
<div data-board></div>
<div class="rows">${this.start(this.state.board).map((u, i) => `
<button class="row" data-up="${i}" style="--c:${u.color};--i:url(${this.icon(u.icon)})"><i class="ic"></i><span class="name">${u.name}</span><span class="lv"></span><span class="cost"></span></button>`).join('')}</div>
<canvas class="fx"></canvas></div>`
    this.root = el.firstChild
    this.root.prepend(this.back.canvas)
    this.fit()
    this.update()
    this.view = this.board(this.root.querySelector('[data-board]'), bmp, bmp.cells)
    this.look()
  },
  zoomed(percent, atMin, atMax) {
    this.root.querySelector('[data-zoom-text]').textContent = percent + '%'
    for (const [name, off] of [['out', atMin], ['in', atMax], ['fit', atMin]]) this.root.querySelector(`[data-zoom="${name}"]`).disabled = off
  },
}
document.head.appendChild(Object.assign(document.createElement('style'), { id: 'panel-css' }))
