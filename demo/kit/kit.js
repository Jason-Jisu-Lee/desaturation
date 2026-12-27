const DEMO = {
  designs: [],
  state: { design: 0, board: '1', bar: true },
  scale: 1,
  add(o) {
    this.designs.push(o)
  },
  fit() {
    const view = document.getElementById('view'), el = document.getElementById('screen'), d = devicePixelRatio, r = view.getBoundingClientRect()
    const W = Math.floor(r.width * d + 1e-3), H = Math.floor(r.height * d + 1e-3)
    let k = Math.max(1, Math.round(Math.min(W / 1920, H / 1080)))
    if (W / k < 1200 || H / k < 600) k = Math.min(W / 1200, H / 600)
    this.scale = k / d
    el.style.width = Math.floor(W / k) + 'px'
    el.style.height = Math.floor(H / k) + 'px'
    el.classList.toggle('low', H / k < 900)
    el.style.transform = `scale(${k / d})`
  },
  paint() {
    const { root, frame, now } = this, el = document.getElementById('screen')
    if (!root || !frame) return
    for (const cv of root.querySelectorAll('canvas.bg, canvas.fx')) {
      cv.width = el.offsetWidth
      cv.height = el.offsetHeight
    }
    now.background(root.querySelector('canvas.bg').getContext('2d'), el.offsetWidth, el.offsetHeight, frame)
  },
  framed(x, y, w, h) {
    this.frame = { x, y: y + 88, w, h }
    this.paint()
  },
  show() {
    const o = this.now = this.designs[this.state.design], el = document.getElementById('screen'), bmp = this.bitmaps[this.state.board]
    this.root = this.frame = null
    document.getElementById('design-css').textContent = o.css
    el.innerHTML = `<div class="s"><canvas class="bg"></canvas>
<div class="top"><div class="wallet"><p data-hue></p><p>hue</p></div>
<div class="zoom${bmp.w > 1 ? '' : ' none'}"><p data-zoom-text></p><button class="btn" data-zoom="out">-</button><button class="btn" data-zoom="in">+</button><button class="btn" data-zoom="fit">Fit</button></div></div>
<div class="top end"><button class="btn">Menu</button></div>
<div data-board></div>
<div class="rows">${this.start(this.state.board).map((u, i) => `
<button class="row" data-up="${i}" style="--c:${u.color};--i:url(${this.icon(u.icon)})"><i class="ic"></i><span class="name">${u.name}</span><span class="lv"></span><span class="cost"></span></button>`).join('')}</div>
<canvas class="fx"></canvas></div>`
    this.root = el.firstChild
    this.update()
    this.view = this.board(this.root.querySelector('[data-board]'), bmp, bmp.cells)
  },
  zoomed(percent, atMin, atMax) {
    this.root.querySelector('[data-zoom-text]').textContent = percent + '%'
    for (const [name, off] of [['out', atMin], ['in', atMax], ['fit', atMin]]) this.root.querySelector(`[data-zoom="${name}"]`).disabled = off
  },
}
document.head.appendChild(Object.assign(document.createElement('style'), { id: 'design-css' }))
