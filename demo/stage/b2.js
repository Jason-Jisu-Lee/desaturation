DEMO.add({
  id: 'b2',
  name: 'One column',
  css: `
.b2 { container-type: size; }
.b2 .lay { position: absolute; top: 0; bottom: 0; left: var(--in, 0px); right: var(--in, 0px); --m: 16px; }
@container (min-width: 1600px) and (min-height: 900px) { .b2 .lay { --m: 24px; } }
.b2 [data-board] { position: absolute; left: calc(328px + var(--m) * 2); top: 0; right: 0; bottom: 0; }
.b2 [data-board] canvas { filter: drop-shadow(4px 0 0 var(--track)) drop-shadow(0 4px 0 var(--track)) drop-shadow(-4px 0 0 var(--track)) drop-shadow(0 -4px 0 var(--track)); }
.b2 .col { position: absolute; left: var(--m); top: var(--m); bottom: var(--m); width: 328px; display: flex; flex-direction: column; border: 2px solid var(--outline); background: var(--bg); }
.b2 .hue { display: flex; gap: 8px; padding: 4px 14px; }
.b2 .hue .n { font-size: 54px; line-height: 54px; }
.b2 .hue .u { margin-top: 21px; color: var(--dim); }
.b2 .ups { flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto; }
.b2 .ups::-webkit-scrollbar { width: 8px; }
.b2 .ups::-webkit-scrollbar-thumb { background: var(--outline); }
.b2 .up { display: grid; grid-template-columns: 1fr 76px 56px; width: 324px; height: 44px; padding: 7px 14px 8px; border-top: 2px solid var(--edge); text-align: left; }
.b2 .up span:nth-child(2) { color: var(--dim); }
.b2 .up span:nth-child(3) { text-align: right; }
.b2 .up:not(.off):hover { background: var(--edge); }
.b2 .up:not(.off):active { background: var(--text); }
.b2 .up:not(.off):active span { color: var(--bg); }
.b2 .off { cursor: default; }
.b2 .up.no span { color: var(--gray2); }
.b2 .voice { margin: 10px 14px; padding-left: 14px; border-left: 2px solid var(--gray2); color: var(--dim); }
.b2 .driver { padding: 8px 14px 10px; border-top: 2px solid var(--edge); }
.b2 .driver .dim { color: var(--dim); }
.b2 .bar { height: 4px; margin: 8px 0 4px; background: var(--edge); }
.b2 .bar i { display: block; height: 4px; background: var(--text); }
.b2 .tools { display: flex; gap: 8px; padding: 10px 14px; border-top: 2px solid var(--edge); }
.b2 .btn { width: 52px; height: 44px; padding: 6px 0 7px 18px; border: 2px solid var(--outline); background: var(--bg); clip-path: var(--cut); text-align: left; }
.b2 .btn:hover { border-color: var(--text); }
.b2 .btn:active { background: var(--text); border-color: var(--text); color: var(--bg); }
.b2 .btn:disabled { border-color: var(--edge); background: var(--bg); color: var(--gray2); cursor: default; }
.b2 [data-zoom="out"] { padding-left: 19px; }
.b2 [data-zoom="fit"] { width: 72px; padding-left: 22px; }
.b2 [data-menu] { width: 96px; padding-left: 20px; }
`,
  html: d => {
    const num = s => parseFloat(s) * ({ k: 1e3, M: 1e6 }[String(s).slice(-1)] || 1)
    const part = num(d.drained) / num(d.total), fill = part > 0 ? Math.max(2, Math.round(part * 296)) : 0
    return `
<div class="lay">
  <div data-board></div>
  <aside class="col">
    <section class="hue">
      <p class="n">${d.hue}</p>
      <p class="u">hue</p>
    </section>
    <div class="ups">${d.upgrades.map(u => `
      <button class="up${u.owned ? ' off' : u.can ? '' : ' off no'}">
        <span>${u.name}</span>
        <span>${u.owned ? 'On' : 'Level ' + u.level}</span>
        <span>${u.owned ? '' : u.cost}</span>
      </button>`).join('')}
    </div>
    <p class="voice">${d.narration}</p>
    <section class="driver">
      <p class="dim">Driver</p>
      <p class="dim">Job ${d.job} of ${d.jobs}</p>
      <p>${d.order}</p>
      <div class="bar"><i style="width:${fill}px"></i></div>
      <p class="dim">${d.drained} of ${d.total} pixels drained</p>
    </section>
    <div class="tools">
      <button class="btn" data-zoom="out">-</button>
      <button class="btn" data-zoom="in">+</button>
      <button class="btn" data-zoom="fit">Fit</button>
      <button class="btn" data-menu>Menu</button>
    </div>
  </aside>
</div>`
  },
  background(g, w, h) {
    const x = Math.floor((w - h * 16 / 9) / 8) * 4, a = x < 120 ? 0 : x
    g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--panel')
    for (let y = 0; y < h; y += 2) for (let s = a + (h * 24 - y) % 24; s < w - a; s += 24) g.fillRect(s, y, 2, 2)
  },
  ready(root) {
    const lay = root.querySelector('.lay')
    const fit = () => {
      const x = Math.floor((root.clientWidth - root.clientHeight * 16 / 9) / 8) * 4
      lay.style.setProperty('--in', (x < 120 ? 0 : x) + 'px')
    }
    new ResizeObserver(fit).observe(root)
    fit()
  },
})
