DEMO.add({
  id: 'b1',
  name: 'Corner panels',
  css: `
.b1 { container-type: size; }
.b1 [data-board] { position: absolute; inset: 0; }
.b1 [data-board] canvas { filter: drop-shadow(4px 0 0 var(--track)) drop-shadow(0 4px 0 var(--track)) drop-shadow(-4px 0 0 var(--track)) drop-shadow(0 -4px 0 var(--track)); }
.b1 .hud { position: absolute; top: 0; bottom: 0; left: var(--in, 0px); right: var(--in, 0px); --m: 16px; pointer-events: none; }
@container (min-width: 1600px) and (min-height: 900px) { .b1 .hud { --m: 24px; } }
.b1 .hud > * { position: absolute; display: flex; flex-direction: column; gap: 8px; width: 304px; pointer-events: auto; }
.b1 .eco { left: var(--m); top: var(--m); }
.b1 .hue { display: flex; gap: 8px; height: 64px; padding: 3px 14px; border: 2px solid var(--outline); background: var(--bg); }
.b1 .hue .n { font-size: 54px; line-height: 54px; }
.b1 .hue .u { margin-top: 21px; color: var(--dim); }
.b1 .ups { display: flex; flex-direction: column; gap: 4px; background: var(--bg); clip-path: var(--cut); }
.b1 .up { display: grid; grid-template-columns: 1fr 76px 48px; height: 44px; padding: 6px 14px 7px; border: 2px solid var(--outline); background: var(--bg); clip-path: var(--cut); text-align: left; }
.b1 .up span:nth-child(2) { color: var(--dim); }
.b1 .up span:nth-child(3) { text-align: right; }
.b1 .up:not(.off):hover { border-color: var(--text); }
.b1 .up:not(.off):active { border-color: var(--text); background: var(--text); }
.b1 .up:not(.off):active span { color: var(--bg); }
.b1 .off { border-color: var(--edge); cursor: default; }
.b1 .up.no span { color: var(--gray2); }
.b1 .driver { right: var(--m); top: var(--m); gap: 0; padding: 8px 14px 10px; border: 2px solid var(--outline); background: var(--bg); }
.b1 .driver .dim { color: var(--dim); }
.b1 .bar { height: 4px; margin: 8px 0 4px; background: var(--edge); }
.b1 .bar i { display: block; height: 4px; background: var(--text); }
.b1 .low { right: var(--m); bottom: var(--m); }
.b1 .voice { padding: 10px 14px; border-left: 2px solid var(--gray2); background: var(--panel); color: var(--dim); }
.b1 .tools { display: flex; gap: 8px; height: 44px; background: var(--bg); clip-path: var(--cut); }
.b1 .btn { width: 56px; height: 44px; padding: 6px 0 7px 20px; border: 2px solid var(--outline); background: var(--bg); clip-path: var(--cut); text-align: left; }
.b1 .btn:hover { border-color: var(--text); }
.b1 .btn:active { background: var(--text); border-color: var(--text); color: var(--bg); }
.b1 .btn:disabled { border-color: var(--edge); background: var(--bg); color: var(--gray2); cursor: default; }
.b1 [data-zoom="out"] { padding-left: 21px; }
.b1 [data-zoom="fit"] { width: 72px; padding-left: 22px; }
.b1 [data-menu] { width: 96px; }
`,
  html: d => {
    const num = s => parseFloat(s) * ({ k: 1e3, M: 1e6 }[String(s).slice(-1)] || 1)
    const part = num(d.drained) / num(d.total), fill = part > 0 ? Math.max(2, Math.round(part * 272)) : 0
    return `
<div data-board></div>
<div class="hud">
  <div class="eco">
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
  </div>
  <section class="driver">
    <p class="dim">Driver</p>
    <p class="dim">Job ${d.job} of ${d.jobs}</p>
    <p>${d.order}</p>
    <div class="bar"><i style="width:${fill}px"></i></div>
    <p class="dim">${d.drained} of ${d.total} pixels drained</p>
  </section>
  <div class="low">
    <p class="voice">${d.narration}</p>
    <div class="tools">
      <button class="btn" data-zoom="out">-</button>
      <button class="btn" data-zoom="in">+</button>
      <button class="btn" data-zoom="fit">Fit</button>
      <button class="btn" data-menu>Menu</button>
    </div>
  </div>
</div>`
  },
  background(g, w, h) {
    const x = Math.floor((w - h * 16 / 9) / 8) * 4, a = x < 120 ? 0 : x
    g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--panel')
    for (let y = 0; y < h; y += 8) g.fillRect(a, y, w - a * 2, 2)
  },
  ready(root) {
    const hud = root.querySelector('.hud')
    const fit = () => {
      const x = Math.floor((root.clientWidth - root.clientHeight * 16 / 9) / 8) * 4
      hud.style.setProperty('--in', (x < 120 ? 0 : x) + 'px')
    }
    new ResizeObserver(fit).observe(root)
    fit()
  },
})
