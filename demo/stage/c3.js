DEMO.add({
  id: 'c3',
  name: 'Console',
  css: `
.c3 { display: grid; grid-template: 64px minmax(0, 1fr) / minmax(0, 1fr) 400px; line-height: 28px; }
.c3 .bar { display: flex; align-items: flex-start; justify-content: space-between; padding: 12px 24px 0; border-bottom: 2px solid var(--edge); }
.c3 .bar + .bar { justify-content: flex-end; border-left: 2px solid var(--edge); }
.c3 .wallet { display: flex; align-items: baseline; gap: 12px; margin-top: -8px; }
.c3 .hue { font-size: 54px; line-height: 56px; }
.c3 .unit { color: var(--dim); }
.c3 button { height: 40px; background: var(--edge); clip-path: var(--cut); }
.c3 button:hover { background: var(--outline); }
.c3 button:active { background: var(--text); color: var(--bg); }
.c3 button:disabled { background: var(--track); color: var(--gray1); cursor: default; }
.c3 .bar button { width: 40px; }
.c3 .bar [data-zoom="fit"] { width: 60px; }
.c3 .bar [data-menu] { width: 80px; }
.c3 .zoom { display: flex; align-items: center; gap: 4px; }
.c3 .zoom p { width: 84px; padding-right: 12px; color: var(--dim); text-align: right; }
.c3 [data-board] i { position: absolute; background: var(--edge); }
.c3 .side { display: flex; flex-direction: column; min-height: 0; border-left: 2px solid var(--edge); }
.c3 .rows { display: flex; flex-direction: column; gap: 4px; min-height: 0; margin-bottom: auto; padding: 12px 16px 12px 22px; overflow-y: auto; scrollbar-gutter: stable; }
.c3 .rows::-webkit-scrollbar { width: 8px; }
.c3 .rows::-webkit-scrollbar-thumb { background: var(--edge); }
.c3 .row { display: grid; grid-template-columns: minmax(0, 1fr) 96px 72px; align-items: center; flex: none; width: 100%; height: 40px; padding: 0 16px; text-align: right; }
.c3 .row span:first-child { text-align: left; }
.c3 .lv { color: var(--dim); }
.c3 button:active .lv, .c3 button:disabled .lv { color: inherit; }
.c3 .say, .c3 .voice { flex: none; padding: 20px 24px 24px 22px; border-top: 2px solid var(--edge); color: var(--dim); }
.c3 .say { display: grid; grid-template-columns: 80px minmax(0, 1fr); }
.c3 .who { color: var(--gray1); }
.c3 .order { color: var(--text); }
.c3 .meter { display: flex; gap: 4px; margin-top: 12px; }
.c3 .meter i { width: 8px; height: 8px; background: var(--edge); }
.c3 .meter .on { background: var(--text); }
.c3 .voice { display: flex; gap: 12px; padding-bottom: 20px; }
.c3 .voice i { flex: none; width: 8px; height: 8px; margin-top: 12px; background: var(--yellow); }
`,
  html: d => {
    const n = s => parseFloat(s) * (/k$/.test(s) ? 1e3 : /M$/.test(s) ? 1e6 : 1)
    const on = Math.max(1, Math.round(23 * n(d.drained) / n(d.total)))
    return `
<div class="bar">
  <div class="wallet"><p class="hue">${d.hue}</p><p class="unit">hue</p></div>
  <div class="zoom">
    <p data-zoom-text></p>
    <button data-zoom="out">-</button>
    <button data-zoom="in">+</button>
    <button data-zoom="fit">Fit</button>
  </div>
</div>
<div class="bar"><button data-menu>Menu</button></div>
<div data-board></div>
<aside class="side">
  <div class="rows">${d.upgrades.map(u => u.owned ? `
    <div class="row"><span>${u.name}</span><span class="lv">On</span><span></span></div>` : `
    <button class="row"${u.can ? '' : ' disabled'}><span>${u.name}</span><span class="lv">Level ${u.level}</span><span>${u.cost}</span></button>`).join('')}
  </div>
  <div class="say">
    <p class="who">Driver</p>
    <div>
      <p class="order">${d.order}</p>
      <p>Job ${d.job} of ${d.jobs}</p>
      <p>${d.drained} of ${d.total} pixels drained</p>
      <div class="meter">${Array.from({ length: 23 }, (_, i) => `<i${i < on ? ' class="on"' : ''}></i>`).join('')}</div>
    </div>
  </div>
  <div class="voice"><i></i><p>${d.narration}</p></div>
</aside>`
  },
  background(g, w, h) {
    g.fillStyle = '#121216'
    for (let y = 68; y < h; y += 8) g.fillRect(0, y, w - 400, 2)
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
