DEMO.add({
  id: 'c2',
  name: 'Windows',
  css: `
.c2 { display: grid; grid-template-columns: 304px minmax(0, 1fr) 304px; gap: 12px; padding: 12px; line-height: 28px; }
.c2 .col { display: flex; flex-direction: column; min-height: 0; }
.c2 .lead { display: flex; align-items: center; flex: none; height: 44px; margin-bottom: 12px; }
.c2 .wallet { display: flex; align-items: baseline; gap: 12px; }
.c2 .hue { font-size: 54px; line-height: 56px; }
.c2 .unit { color: var(--dim); }
.c2 .menu { width: 80px; height: 44px; margin-left: auto; background: var(--edge); clip-path: var(--cut); }
.c2 .menu:hover { background: var(--outline); }
.c2 .menu:active { background: var(--text); color: var(--bg); }
.c2 .win { display: flex; flex-direction: column; flex: none; min-height: 0; border: 2px solid var(--edge); background: var(--bg); }
.c2 .strip { display: flex; align-items: flex-start; flex: none; height: 30px; padding: 0 12px; background: var(--edge); color: var(--dim); }
.c2 .main { flex: auto; }
.c2 .main .strip { justify-content: space-between; padding-right: 0; }
.c2 .main [data-board] { flex: auto; background: var(--track); }
.c2 [data-board] i { position: absolute; background: var(--edge); }
.c2 .zoom { display: flex; align-items: flex-start; }
.c2 .zoom button { min-width: 40px; height: 30px; padding: 0 12px 2px; color: var(--text); }
.c2 .zoom button:hover { background: var(--outline); }
.c2 .zoom button:active { background: var(--text); color: var(--bg); }
.c2 .zoom button:disabled { background: none; color: var(--gray1); cursor: default; }
.c2 .zoom p { width: 84px; padding-right: 12px; text-align: right; }
.c2 .cols, .c2 .row { display: grid; grid-template-columns: minmax(0, 1fr) 56px 72px; }
.c2 .cols span, .c2 .row span { text-align: right; }
.c2 .row span:first-child { text-align: left; }
.c2 .rows { display: flex; flex-direction: column; gap: 4px; min-height: 0; padding: 4px; overflow-y: auto; }
.c2 .rows::-webkit-scrollbar { width: 8px; }
.c2 .rows::-webkit-scrollbar-thumb { background: var(--edge); }
.c2 .row { align-items: center; flex: none; width: 100%; height: 36px; padding: 0 8px; }
.c2 button.row { background: var(--track); clip-path: var(--cut); }
.c2 button.row:hover { background: var(--edge); }
.c2 button.row:active { background: var(--text); color: var(--bg); }
.c2 button.row:disabled { background: none; color: var(--gray1); cursor: default; }
.c2 .on { color: var(--dim); }
.c2 .list { flex: 0 1 auto; }
.c2 .say { padding: 12px 12px 16px; color: var(--dim); }
.c2 .order { color: var(--text); }
.c2 .meter { height: 4px; margin-top: 12px; background: var(--edge); }
.c2 .meter i { display: block; height: 4px; background: var(--text); }
.c2 .voice { flex-direction: row; gap: 12px; margin-top: 12px; padding: 12px 12px 16px; color: var(--dim); }
.c2 .voice i { flex: none; width: 8px; height: 8px; margin-top: 12px; background: var(--pink); }
`,
  html: d => {
    const n = s => parseFloat(s) * (/k$/.test(s) ? 1e3 : /M$/.test(s) ? 1e6 : 1)
    const fill = Math.max(4, Math.round(276 * n(d.drained) / n(d.total) / 4) * 4)
    return `
<div class="col">
  <div class="lead"><div class="wallet"><p class="hue">${d.hue}</p><p class="unit">hue</p></div></div>
  <div class="win list">
    <div class="strip cols"><span></span><span>Level</span><span>hue</span></div>
    <div class="rows">${d.upgrades.map(u => u.owned ? `
      <div class="row"><span>${u.name}</span><span class="on">On</span><span></span></div>` : `
      <button class="row"${u.can ? '' : ' disabled'}><span>${u.name}</span><span>${u.level}</span><span>${u.cost}</span></button>`).join('')}
    </div>
  </div>
</div>
<main class="win main">
  <div class="strip">
    <p>${d.name}</p>
    <div class="zoom">
      <p data-zoom-text></p>
      <button data-zoom="out">-</button>
      <button data-zoom="in">+</button>
      <button data-zoom="fit">Fit</button>
    </div>
  </div>
  <div data-board></div>
</main>
<div class="col">
  <div class="lead"><button class="menu" data-menu>Menu</button></div>
  <div class="win">
    <div class="strip"><p>Driver</p></div>
    <div class="say">
      <p class="order">${d.order}</p>
      <p>Job ${d.job} of ${d.jobs}</p>
      <p>${d.drained} of ${d.total} pixels drained</p>
      <div class="meter"><i style="width:${fill}px"></i></div>
    </div>
  </div>
  <div class="win voice"><i></i><p>${d.narration}</p></div>
</div>`
  },
  background(g, w, h, rand) {
    for (const col of document.querySelectorAll('.c2 .col')) {
      const last = col.lastElementChild, rows = Math.floor((h - 20 - last.offsetTop - last.offsetHeight) / 28)
      let run = 0
      for (let k = 0; k < rows * 11; k++) {
        if (!run--) {
          run = Math.floor(rand() * 12)
          g.fillStyle = rand() > 0.75 ? '#17171c' : '#121216'
        }
        g.fillRect(col.offsetLeft + k % 11 * 28, h - 12 - (rows - Math.floor(k / 11)) * 28 + 4, 24, 24)
      }
    }
  },
  ready(root, d) {
    const mount = root.querySelector('[data-board]'), cv = mount.querySelector('canvas'), g = cv.getContext('2d'), draw = g.drawImage.bind(g)
    const plate = mount.insertBefore(document.createElement('i'), cv)
    g.drawImage = (...a) => {
      draw(...a)
      const c = a[7] / a[3], s = c >= 48 ? 4 : c >= 16 ? 2 : c >= 6 ? 1 : 0
      plate.style.left = a[5] - 2 + 'px'
      plate.style.top = a[6] - 2 + 'px'
      plate.style.width = a[7] + 4 - (a[1] + a[3] === d.w ? s : 0) + 'px'
      plate.style.height = a[8] + 4 - (a[2] + a[4] === d.h ? s : 0) + 'px'
    }
    DEMO.view.fit()
  },
})
