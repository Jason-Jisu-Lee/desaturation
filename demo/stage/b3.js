DEMO.add({
  id: 'b3',
  name: 'Bottom bar',
  css: `
.b3 { container-type: size; }
.b3 .lay { position: absolute; inset: 0; display: flex; flex-direction: column; --m: 16px; }
@container (min-width: 1600px) and (min-height: 900px) { .b3 .lay { --m: 24px; } }
.b3 .top { position: relative; flex: 1; min-height: 0; }
.b3 [data-board] { position: absolute; inset: 0; }
.b3 [data-board] canvas { filter: drop-shadow(4px 0 0 var(--track)) drop-shadow(0 4px 0 var(--track)) drop-shadow(-4px 0 0 var(--track)) drop-shadow(0 -4px 0 var(--track)); }
.b3 .hud { position: absolute; inset: var(--m) calc(var(--in, 0px) + var(--m)); pointer-events: none; }
.b3 .hud > * { position: absolute; width: 304px; pointer-events: auto; }
.b3 .side { left: 0; top: 0; display: flex; flex-direction: column; gap: 8px; }
.b3 .hue { display: flex; gap: 8px; height: 64px; padding: 3px 14px; border: 2px solid var(--outline); background: var(--bg); }
.b3 .hue .n { font-size: 54px; line-height: 54px; }
.b3 .hue .u { margin-top: 21px; color: var(--dim); }
.b3 .driver { padding: 8px 14px 10px; border: 2px solid var(--outline); background: var(--bg); }
.b3 .driver .dim { color: var(--dim); }
.b3 .bar { height: 4px; margin: 8px 0 4px; background: var(--edge); }
.b3 .bar i { display: block; height: 4px; background: var(--text); }
.b3 .voice { right: 0; bottom: 0; padding: 10px 14px; border-left: 2px solid var(--gray2); background: var(--panel); color: var(--dim); }
.b3 .tools { right: 0; top: 0; display: flex; gap: 8px; height: 44px; background: var(--bg); clip-path: var(--cut); }
.b3 .btn { width: 56px; height: 44px; padding: 6px 0 7px 20px; border: 2px solid var(--outline); background: var(--bg); clip-path: var(--cut); text-align: left; }
.b3 .btn:hover { border-color: var(--text); }
.b3 .btn:active { background: var(--text); border-color: var(--text); color: var(--bg); }
.b3 .btn:disabled { border-color: var(--edge); background: var(--bg); color: var(--gray2); cursor: default; }
.b3 [data-zoom="out"] { padding-left: 21px; }
.b3 [data-zoom="fit"] { width: 72px; padding-left: 22px; }
.b3 [data-menu] { width: 96px; }
.b3 .dock { position: relative; display: flex; flex-wrap: wrap; margin: 0 var(--in, 0px); background: var(--bg); }
.b3 .dock::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: var(--outline); }
.b3 .up { display: grid; grid-template-columns: 1fr auto; align-content: start; width: 160px; height: 64px; padding: 4px 12px; border-top: 2px solid var(--outline); border-right: 2px solid var(--edge); text-align: left; }
.b3 .up span:nth-child(1) { grid-column: 1 / 3; }
.b3 .up span:nth-child(2) { color: var(--dim); }
.b3 .up:not(.off):hover { background: var(--edge); }
.b3 .up:not(.off):active { background: var(--text); }
.b3 .up:not(.off):active span { color: var(--bg); }
.b3 .off { cursor: default; }
.b3 .up.no span { color: var(--gray2); }
`,
  html: d => {
    const num = s => parseFloat(s) * ({ k: 1e3, M: 1e6 }[String(s).slice(-1)] || 1)
    const part = num(d.drained) / num(d.total), fill = part > 0 ? Math.max(2, Math.round(part * 272)) : 0
    return `
<div class="lay">
  <div class="top">
    <div data-board></div>
    <div class="hud">
      <div class="side">
        <section class="hue">
          <p class="n">${d.hue}</p>
          <p class="u">hue</p>
        </section>
        <section class="driver">
          <p class="dim">Driver</p>
          <p class="dim">Job ${d.job} of ${d.jobs}</p>
          <p>${d.order}</p>
          <div class="bar"><i style="width:${fill}px"></i></div>
          <p class="dim">${d.drained} of ${d.total} pixels drained</p>
        </section>
      </div>
      <div class="tools">
        <button class="btn" data-zoom="out">-</button>
        <button class="btn" data-zoom="in">+</button>
        <button class="btn" data-zoom="fit">Fit</button>
        <button class="btn" data-menu>Menu</button>
      </div>
      <p class="voice">${d.narration}</p>
    </div>
  </div>
  <div class="dock">${d.upgrades.map(u => `
    <button class="up${u.owned ? ' off' : u.can ? '' : ' off no'}">
      <span>${u.name}</span>
      <span>${u.owned ? 'On' : 'Level ' + u.level}</span>
      <span>${u.owned ? '' : u.cost}</span>
    </button>`).join('')}
  </div>
</div>`
  },
  background(g, w, h, rand) {
    const x = Math.floor((w - h * 16 / 9) / 8) * 4, a = x < 120 ? 0 : x, m = w >= 1600 && h >= 900 ? 24 : 16, css = getComputedStyle(document.documentElement)
    const l = a + m, r = w - a - m - 304, keep = [[l, m, 222], [r, m, 44], [r, h - 165 - m, 101]]
    for (let y = 24; y < h - 76; y += 24) for (let s = a + 24; s < w - a - 24; s += 24) {
      const v = rand()
      if (v > 0.05 || Math.abs(s + 4 - w / 2) < h / 2 - 12 || keep.some(([px, py, ph]) => s > px - 32 && s < px + 328 && y > py - 32 && y < py + ph + 24)) continue
      g.fillStyle = css.getPropertyValue(v < 0.008 ? '--edge' : '--track')
      g.fillRect(s, y, 8, 8)
    }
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
