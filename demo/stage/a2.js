DEMO.add({
  id: 'a2',
  name: 'Left panel',
  css: `
.a2 { display: grid; grid-template: minmax(0, 1fr) 164px / 384px minmax(0, 1fr); }
.a2 .dim { color: var(--dim); }
.a2 aside { grid-row: 1 / 3; display: flex; flex-direction: column; min-height: 0; padding: 8px 22px 24px 24px; border-right: 2px solid var(--edge); }
.a2 .purse { flex: none; display: flex; align-items: baseline; gap: 16px; }
.a2 .hue { font-size: 81px; line-height: 81px; }
.a2 .ups { flex: 1; display: flex; flex-direction: column; gap: 4px; min-height: 0; margin: 8px -16px 16px 0; padding-right: 8px; overflow-y: auto; scrollbar-gutter: stable; }
.a2 .ups::-webkit-scrollbar { width: 8px; }
.a2 .ups::-webkit-scrollbar-track { background: var(--track); }
.a2 .ups::-webkit-scrollbar-thumb { background: var(--outline); }
.a2 .up { flex: none; display: grid; grid-template: 28px 28px / minmax(0, 1fr) auto; column-gap: 16px; height: 68px; padding: 4px 14px 0; border: 2px solid var(--outline); clip-path: var(--cut); text-align: left; }
.a2 .up:hover { border-color: var(--text); }
.a2 .up:active { background: var(--text); color: var(--bg); }
.a2 .up:active .dim { color: var(--bg); }
.a2 .up:disabled { border-color: var(--edge); background: none; cursor: default; }
.a2 .up.no, .a2 .up.no .dim { color: var(--gray2); }
.a2 .cost { grid-area: 1 / 2 / 3 / 3; margin-top: 14px; }
.a2 .btn { height: 44px; padding: 6px 16px 7px; border: 2px solid var(--outline); clip-path: var(--cut); }
.a2 .btn:hover { border-color: var(--text); }
.a2 .btn:active { background: var(--text); color: var(--bg); }
.a2 .btn:disabled { border-color: var(--edge); background: none; color: var(--gray2); cursor: default; }
.a2 .menu { flex: none; align-self: flex-start; }
.a2 .sq { position: relative; width: 44px; }
.a2 .sq::before, .a2 .plus::after { content: ''; position: absolute; left: 13px; top: 19px; width: 14px; height: 2px; background: currentColor; }
.a2 .plus::after { left: 19px; top: 13px; width: 2px; height: 14px; }
.a2 .plus { margin-left: 4px; }
.a2 .fit { margin-left: 8px; padding-left: 15px; }
.a2 .con { position: relative; display: flex; min-width: 0; border-top: 4px solid var(--edge); }
.a2 .fill { position: absolute; left: 0; top: -4px; height: 4px; background: var(--pink); }
.a2 .drv { flex: none; display: flex; flex-direction: column; justify-content: space-between; width: 400px; padding: 12px 16px 13px 24px; }
.a2 .voice { flex: 1; min-width: 0; padding: 12px 20px 0; border-left: 2px solid var(--edge); color: var(--dim); line-height: 28px; }
.a2 .voice p { max-width: 640px; }
.a2 .zoom { flex: none; display: flex; padding: 16px 16px 0; border-left: 2px solid var(--edge); }
`,
  html: d => {
    const n = s => parseFloat(s) * (s.endsWith('M') ? 1e6 : s.endsWith('k') ? 1e3 : 1)
    return `
<aside>
  <div class="purse">
    <p class="hue">${d.hue}</p>
    <p class="dim">hue</p>
  </div>
  <div class="ups">${d.upgrades.map(u => `
    <button class="up${u.owned || u.can ? '' : ' no'}"${u.owned || !u.can ? ' disabled' : ''}>
      <span>${u.name}</span>
      <span class="dim">${u.owned ? 'On' : `Level ${u.level}`}</span>
      <span class="cost">${u.owned ? '' : u.cost}</span>
    </button>`).join('')}
  </div>
  <button class="btn menu" data-menu>Menu</button>
</aside>
<div data-board></div>
<div class="con">
  <i class="fill" style="width:max(4px, round(${n(d.drained) / n(d.total) * 100}%, 2px))"></i>
  <section class="drv">
    <div>
      <p class="dim">Driver</p>
      <p>${d.order}</p>
    </div>
    <div class="dim">
      <p>Job ${d.job} of ${d.jobs}</p>
      <p>${d.drained} of ${d.total} pixels drained</p>
    </div>
  </section>
  <section class="voice"><p>${d.narration}</p></section>
  <div class="zoom">
    <button class="btn sq" data-zoom="out"></button>
    <button class="btn sq plus" data-zoom="in"></button>
    <button class="btn fit" data-zoom="fit">Fit</button>
  </div>
</div>`
  },
  background(g, w, h) {
    const x0 = 384, vw = w - x0, vh = h - 164, s = 64
    const lead = half => (half % s && half % s < s / 2 ? half + s / 2 : half) % s - s
    const ox = x0 + lead(vw >> 1), oy = lead(vh >> 1)
    g.fillStyle = '#121216'
    g.fillRect(x0, 0, vw, vh)
    g.beginPath()
    g.rect(x0, 0, vw, vh)
    g.clip()
    g.fillStyle = '#17171c'
    for (let j = 0; oy + j * s < vh; j++) for (let i = j & 1; ox + i * s < w; i += 2) g.fillRect(ox + i * s, oy + j * s, s, s)
  },
})
