DEMO.add({
  id: 'a1',
  name: 'Right panel',
  css: `
.a1 { display: grid; grid-template-columns: minmax(0, 1fr) 400px; }
.a1 .dim { color: var(--dim); }
.a1 .main { display: grid; grid-template-rows: 44px minmax(0, 1fr) 56px; min-width: 0; padding: 16px 24px 24px; }
.a1 .purse { display: flex; align-items: baseline; gap: 12px; }
.a1 .hue { font-size: 54px; line-height: 44px; }
.a1 .plate { display: grid; min-height: 0; margin: 8px 0 12px; border: 2px solid var(--edge); }
.a1 .low { display: flex; align-items: flex-start; justify-content: space-between; gap: 32px; }
.a1 .voice { max-width: 960px; margin-top: 8px; padding-left: 14px; border-left: 2px solid var(--outline); color: var(--dim); line-height: 28px; }
.a1 .zoom { display: flex; flex: none; }
.a1 .pct { width: 76px; padding-top: 8px; }
.a1 .btn { height: 44px; padding: 6px 16px 7px; border: 2px solid var(--outline); clip-path: var(--cut); }
.a1 .btn:hover { border-color: var(--text); }
.a1 .btn:active { background: var(--text); color: var(--bg); }
.a1 .btn:disabled { border-color: var(--edge); background: none; color: var(--gray2); cursor: default; }
.a1 .sq { position: relative; width: 44px; }
.a1 .sq::before, .a1 .plus::after { content: ''; position: absolute; left: 13px; top: 19px; width: 14px; height: 2px; background: currentColor; }
.a1 .plus::after { left: 19px; top: 13px; width: 2px; height: 14px; }
.a1 .fit { margin-left: 8px; padding-left: 15px; }
.a1 aside { display: flex; flex-direction: column; gap: 16px; min-height: 0; padding: 24px 24px 36px 22px; border-left: 2px solid var(--edge); }
.a1 .job { flex: none; padding: 14px 14px 16px; border: 2px solid var(--edge); background: var(--panel); }
.a1 .order { margin-top: 4px; }
.a1 .num { margin-top: 12px; }
.a1 .meter { height: 8px; margin: 8px 0; background: var(--edge); }
.a1 .meter i { display: block; height: 8px; background: var(--text); }
.a1 .ups { flex: 1; display: flex; flex-direction: column; gap: 4px; min-height: 0; margin-right: -16px; padding-right: 8px; overflow-y: auto; scrollbar-gutter: stable; }
.a1 .ups::-webkit-scrollbar { width: 8px; }
.a1 .ups::-webkit-scrollbar-track { background: var(--track); }
.a1 .ups::-webkit-scrollbar-thumb { background: var(--outline); }
.a1 .up { flex: none; display: grid; grid-template-columns: minmax(0, 1fr) 84px 60px; align-items: center; height: 44px; padding: 0 14px 1px; border: 2px solid var(--outline); clip-path: var(--cut); text-align: left; }
.a1 .up:hover { border-color: var(--text); }
.a1 .up:active { background: var(--text); color: var(--bg); }
.a1 .up:active .dim { color: var(--bg); }
.a1 .up:disabled { border-color: var(--edge); background: none; cursor: default; }
.a1 .up.no, .a1 .up.no .dim { color: var(--gray2); }
.a1 .cost { text-align: right; }
.a1 .menu { flex: none; text-align: center; }
`,
  html: d => {
    const n = s => parseFloat(s) * (s.endsWith('M') ? 1e6 : s.endsWith('k') ? 1e3 : 1)
    const fill = Math.max(2, Math.round(160 * n(d.drained) / n(d.total)) * 2)
    return `
<div class="main">
  <div class="purse">
    <p class="hue">${d.hue}</p>
    <p class="dim">hue</p>
  </div>
  <div class="plate"><div data-board></div></div>
  <div class="low">
    <p class="voice">${d.narration}</p>
    <div class="zoom">
      <button class="btn sq" data-zoom="out"></button>
      <p class="pct" data-zoom-text></p>
      <button class="btn sq plus" data-zoom="in"></button>
      <button class="btn fit" data-zoom="fit">Fit</button>
    </div>
  </div>
</div>
<aside>
  <section class="job">
    <p class="dim">Driver</p>
    <p class="order">${d.order}</p>
    <p class="dim num">Job ${d.job} of ${d.jobs}</p>
    <div class="meter"><i style="width:${fill}px"></i></div>
    <p class="dim">${d.drained} of ${d.total} pixels drained</p>
  </section>
  <div class="ups">${d.upgrades.map(u => `
    <button class="up${u.owned || u.can ? '' : ' no'}"${u.owned || !u.can ? ' disabled' : ''}>
      <span>${u.name}</span>
      <span class="dim">${u.owned ? 'On' : `Level ${u.level}`}</span>
      <span class="cost">${u.owned ? '' : u.cost}</span>
    </button>`).join('')}
  </div>
  <button class="btn menu" data-menu><span>Menu</span></button>
</aside>`
  },
  background(g, w, h) {
    g.fillStyle = '#17171c'
    g.fillRect(24, 68, w - 448, h - 160)
    g.fillStyle = 'rgba(255,255,255,0.035)'
    for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1)
  },
  ready(root) {
    const t = root.querySelector('[data-zoom-text]'), g = document.createElement('canvas').getContext('2d')
    const center = () => {
      g.font = '27px "Jersey 15"'
      t.style.paddingLeft = Math.floor((76 - g.measureText(t.textContent).width) / 2) + 'px'
    }
    new MutationObserver(center).observe(t, { childList: true })
    center()
  },
})
