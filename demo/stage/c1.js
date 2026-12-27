DEMO.add({
  id: 'c1',
  name: 'Side dock',
  css: `
.c1 { display: grid; grid-template: minmax(0, 1fr) 40px / 384px minmax(0, 1fr); line-height: 28px; }
.c1 .dock { grid-row: 1 / 3; display: flex; flex-direction: column; min-height: 0; background: var(--bg); }
.c1 .top { display: flex; align-items: center; justify-content: space-between; flex: none; height: 88px; padding: 0 24px; }
.c1 .wallet { display: flex; align-items: baseline; gap: 12px; }
.c1 .hue { font-size: 54px; line-height: 56px; }
.c1 .unit { color: var(--dim); }
.c1 .key { width: 40px; height: 32px; background: var(--edge); color: var(--text); clip-path: var(--cut); }
.c1 .key:hover { background: var(--outline); }
.c1 .key:active { background: var(--text); color: var(--bg); }
.c1 .key:disabled { background: var(--track); color: var(--gray1); cursor: default; }
.c1 [data-zoom="fit"] { width: 60px; }
.c1 [data-menu] { width: 80px; height: 40px; }
.c1 .table { display: flex; flex-direction: column; min-height: 0; padding-bottom: 16px; }
.c1 .head, .c1 .row { display: grid; grid-template-columns: minmax(0, 1fr) 56px 80px; align-items: center; padding: 0 16px; }
.c1 .head { flex: none; height: 32px; margin: 0 24px; color: var(--gray1); }
.c1 .head span, .c1 .row span { text-align: right; }
.c1 .row span:first-child { text-align: left; }
.c1 .rows { display: flex; flex-direction: column; gap: 4px; min-height: 0; padding: 0 16px 0 24px; overflow-y: auto; scrollbar-gutter: stable; }
.c1 .rows::-webkit-scrollbar { width: 8px; }
.c1 .rows::-webkit-scrollbar-thumb { background: var(--edge); }
.c1 .row { flex: none; width: 100%; height: 36px; }
.c1 button.row { background: var(--track); clip-path: var(--cut); }
.c1 button.row:hover { background: var(--edge); }
.c1 button.row:active { background: var(--text); color: var(--bg); }
.c1 button.row:disabled { background: none; color: var(--gray1); cursor: default; }
.c1 .on { color: var(--dim); }
.c1 .voice { flex: none; margin: auto 24px 24px; padding-left: 14px; border-left: 2px solid var(--teal); color: var(--dim); }
.c1 .driver { flex: none; padding: 16px 24px 24px; border-top: 2px solid var(--edge); color: var(--dim); }
.c1 .tag { color: var(--gray1); }
.c1 .order { color: var(--text); }
.c1 .meter { height: 4px; margin-top: 12px; background: var(--edge); }
.c1 .meter i { display: block; height: 4px; background: var(--text); }
.c1 [data-board] i { position: absolute; background: var(--edge); }
.c1 .status { display: flex; align-items: center; padding-left: 24px; background: var(--bg); color: var(--dim); }
.c1 .zoom { display: flex; gap: 4px; }
.c1 .scale { flex: none; width: 96px; padding-left: 12px; }
`,
  html: d => {
    const n = s => parseFloat(s) * (/k$/.test(s) ? 1e3 : /M$/.test(s) ? 1e6 : 1)
    const fill = Math.max(4, Math.round(336 * n(d.drained) / n(d.total) / 4) * 4)
    return `
<aside class="dock">
  <div class="top">
    <div class="wallet"><p class="hue">${d.hue}</p><p class="unit">hue</p></div>
    <button class="key" data-menu>Menu</button>
  </div>
  <div class="table">
    <div class="head"><span></span><span>Level</span><span>hue</span></div>
    <div class="rows">${d.upgrades.map(u => u.owned ? `
      <div class="row"><span>${u.name}</span><span class="on">On</span><span></span></div>` : `
      <button class="row"${u.can ? '' : ' disabled'}><span>${u.name}</span><span>${u.level}</span><span>${u.cost}</span></button>`).join('')}
    </div>
  </div>
  <p class="voice">${d.narration}</p>
  <div class="driver">
    <p class="tag">Driver</p>
    <p class="order">${d.order}</p>
    <p>Job ${d.job} of ${d.jobs}</p>
    <p>${d.drained} of ${d.total} pixels drained</p>
    <div class="meter"><i style="width:${fill}px"></i></div>
  </div>
</aside>
<div data-board></div>
<footer class="status">
  <div class="zoom">
    <button class="key" data-zoom="out">-</button>
    <button class="key" data-zoom="in">+</button>
    <button class="key" data-zoom="fit">Fit</button>
  </div>
  <p class="scale" data-zoom-text></p>
  <p>${d.name}</p>
</footer>`
  },
  background(g, w, h) {
    g.fillStyle = '#17171c'
    g.fillRect(384, 0, w - 384, h - 40)
    if (!this.at) return
    const [x, y, p, nx, ny] = this.at
    g.fillStyle = '#3a3a44'
    for (let i = -Math.ceil(x / p); x + i * p < w; i++) for (let j = -Math.ceil(y / p); y + j * p < h; j++) {
      if (i < 0 || i > nx || j < 0 || j > ny) g.fillRect(x + i * p, y + j * p, 4, 4)
    }
  },
  ready(root, d) {
    const mount = root.querySelector('[data-board]'), cv = mount.querySelector('canvas'), g = cv.getContext('2d'), draw = g.drawImage.bind(g)
    const plate = mount.insertBefore(document.createElement('i'), cv), bg = root.querySelector('canvas.bg')
    g.drawImage = (...a) => {
      draw(...a)
      const c = a[7] / a[3], s = c >= 48 ? 4 : c >= 16 ? 2 : c >= 6 ? 1 : 0, m = [1, 5, 10, 50].find(v => v * c >= 48)
      plate.style.left = a[5] - 2 + 'px'
      plate.style.top = a[6] - 2 + 'px'
      plate.style.width = a[7] + 4 - (a[1] + a[3] === d.w ? s : 0) + 'px'
      plate.style.height = a[8] + 4 - (a[2] + a[4] === d.h ? s : 0) + 'px'
      this.at = [mount.offsetLeft + a[5] - a[1] * c - (s === 4 ? 4 : s ? 3 : 2), a[6] - a[2] * c - (s === 4 ? 4 : s ? 3 : 2), m * c, d.w / m, d.h / m]
      this.background(bg.getContext('2d'), bg.width, bg.height)
    }
    DEMO.view.fit()
  },
})
