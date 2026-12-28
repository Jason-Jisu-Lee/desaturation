const DEMO = {
  themes: [],
  stage: { 1: 0, 3: 2, 10: 1, 30: 3 },
  state: { hue: 3, board: '10', run: 'some', back: 1, color: 'stage', bar: true },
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
    el.style.setProperty('--stage', (this.size[0] - 440 & ~3) + 'px')
    el.style.transform = `scale(${k / d})`
    const fx = this.root?.querySelector('canvas.fx')
    if (fx) [fx.width, fx.height] = this.size
    this.back.size(...this.size)
  },
  framed(x, y, w, h) {
    this.frame = { x, y: y + 88, w, h }
  },
  look() {
    const t = this.theme = this.themes[this.state.color === 'stage' ? this.stage[this.state.board] : 0], el = document.getElementById('screen')
    for (const k of ['bg', 'text', 'dim', 'off', 'line', 'accent']) el.style.setProperty('--' + k, t[k])
    el.style.setProperty('--panel', t.bg + 'e0')
    this.back.use(t)
    this.view.inks(t.tint)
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
<button class="row" data-up="${i}"><span class="name">${u.name}<i></i></span><span class="cost"></span></button>`).join('')}</div>
<canvas class="fx"></canvas><p class="tip" hidden></p></div>`
    this.root = el.firstChild
    this.root.prepend(this.back.canvas)
    this.fit()
    this.update()
    this.view = this.board(this.root.querySelector('[data-board]'), bmp, bmp.cells)
    this.pops = []
    this.blinks = []
    this.look()
  },
  zoomed(percent, atMin, atMax) {
    this.root.querySelector('[data-zoom-text]').textContent = percent + '%'
    for (const [name, off] of [['out', atMin], ['in', atMax], ['fit', atMin]]) this.root.querySelector(`[data-zoom="${name}"]`).disabled = off
  },
}
