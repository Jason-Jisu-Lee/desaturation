DEMO.add({
  id: 'a3',
  name: 'Two panels',
  css: `
.a3 { display: grid; grid-template-columns: 352px minmax(0, 1fr) 352px; }
.a3 .dim { color: var(--dim); }
.a3 .rail { display: flex; flex-direction: column; min-height: 0; }
.a3 .left { border-right: 2px solid var(--edge); }
.a3 .right { border-left: 2px solid var(--edge); }
.a3 .left > * { padding-left: 24px; padding-right: 22px; }
.a3 .right > * { padding-left: 22px; padding-right: 24px; }
.a3 .head { flex: none; display: flex; align-items: center; height: 88px; border-bottom: 2px solid var(--edge); }
.a3 .right .head { justify-content: flex-end; }
.a3 .purse { display: flex; align-items: baseline; gap: 12px; }
.a3 .hue { font-size: 54px; line-height: 54px; }
.a3 .job { flex: none; padding-top: 20px; padding-bottom: 22px; border-bottom: 2px solid var(--edge); }
.a3 .order { margin-top: 4px; }
.a3 .num { margin-top: 12px; }
.a3 .meter { height: 8px; margin: 8px 0; background: var(--edge); }
.a3 .meter i { display: block; height: 8px; background: var(--text); }
.a3 .say { flex: none; padding-top: 24px; }
.a3 .voice { padding-left: 14px; border-left: 2px solid var(--purple); color: var(--purple); line-height: 28px; }
.a3 .zoom { display: flex; margin-top: auto; padding-bottom: 24px; }
.a3 .pct { width: 76px; padding-top: 8px; }
.a3 .btn { height: 44px; padding: 6px 16px 7px; border: 2px solid var(--outline); clip-path: var(--cut); }
.a3 .btn:hover { border-color: var(--text); }
.a3 .btn:active { background: var(--text); color: var(--bg); }
.a3 .btn:disabled { border-color: var(--edge); background: none; color: var(--gray2); cursor: default; }
.a3 .sq { position: relative; width: 44px; }
.a3 .sq::before, .a3 .plus::after { content: ''; position: absolute; left: 13px; top: 19px; width: 14px; height: 2px; background: currentColor; }
.a3 .plus::after { left: 19px; top: 13px; width: 2px; height: 14px; }
.a3 .fit { margin-left: 8px; padding-left: 15px; }
.a3 [data-board] { margin: 16px; }
.a3 .ups { flex: 1; display: flex; flex-direction: column; gap: 4px; min-height: 0; padding-top: 24px; padding-bottom: 24px; overflow-y: auto; }
.a3 .right .ups { padding-right: 16px; scrollbar-gutter: stable; }
.a3 .ups::-webkit-scrollbar { width: 8px; }
.a3 .ups::-webkit-scrollbar-track { background: var(--track); }
.a3 .ups::-webkit-scrollbar-thumb { background: var(--outline); }
.a3 .up { flex: none; display: grid; grid-template-columns: minmax(0, 1fr) 76px; height: 68px; border: 2px solid var(--outline); clip-path: var(--cut); text-align: left; }
.a3 .what { display: grid; grid-template-rows: 28px 28px; padding: 4px 14px 0; }
.a3 .cost { padding: 18px 14px 0 0; border-left: 2px solid var(--outline); text-align: right; }
.a3 .up:hover, .a3 .up:hover .cost { border-color: var(--text); }
.a3 .up:active { background: var(--text); color: var(--bg); }
.a3 .up:active .dim { color: var(--bg); }
.a3 .up:active .cost { border-color: var(--bg); }
.a3 .up:disabled, .a3 .up:disabled .cost { border-color: var(--edge); background: none; cursor: default; }
.a3 .up.no, .a3 .up.no .dim { color: var(--gray2); }
`,
  html: d => {
    const n = s => parseFloat(s) * (s.endsWith('M') ? 1e6 : s.endsWith('k') ? 1e3 : 1)
    const fill = Math.max(2, Math.round(152 * n(d.drained) / n(d.total)) * 2)
    return `
<div class="rail left">
  <div class="head">
    <div class="purse">
      <p class="hue">${d.hue}</p>
      <p class="dim">hue</p>
    </div>
  </div>
  <section class="job">
    <p class="dim">Driver</p>
    <p class="order">${d.order}</p>
    <p class="dim num">Job ${d.job} of ${d.jobs}</p>
    <div class="meter"><i style="width:${fill}px"></i></div>
    <p class="dim">${d.drained} of ${d.total} pixels drained</p>
  </section>
  <section class="say"><p class="voice">${d.narration}</p></section>
  <div class="zoom">
    <button class="btn sq" data-zoom="out"></button>
    <p class="pct" data-zoom-text></p>
    <button class="btn sq plus" data-zoom="in"></button>
    <button class="btn fit" data-zoom="fit">Fit</button>
  </div>
</div>
<div data-board></div>
<div class="rail right">
  <div class="head"><button class="btn" data-menu>Menu</button></div>
  <div class="ups">${d.upgrades.map(u => `
    <button class="up${u.owned || u.can ? '' : ' no'}"${u.owned || !u.can ? ' disabled' : ''}>
      <span class="what">
        <span>${u.name}</span>
        <span class="dim">${u.owned ? 'On' : `Level ${u.level}`}</span>
      </span>${u.owned ? '' : `
      <span class="cost">${u.cost}</span>`}
    </button>`).join('')}
  </div>
</div>`
  },
  background(g, w, h) {
    const x0 = 352, vw = w - 704, s = 64, cx = x0 + (vw >> 1) - 1, cy = (h >> 1) - 1, xs = [], ys = []
    for (let x = cx - Math.floor((cx - x0 - 16) / s) * s; x < x0 + vw - 16; x += s) xs.push(x)
    for (let y = cy - Math.floor((cy - 16) / s) * s; y < h - 16; y += s) ys.push(y)
    g.fillStyle = '#121216'
    g.fillRect(x0, 0, vw, h)
    g.fillStyle = '#17171c'
    for (const x of xs) g.fillRect(x, 0, 2, h)
    for (const y of ys) g.fillRect(x0, y, vw, 2)
    g.fillStyle = '#2a2a33'
    for (const x of xs) {
      g.fillRect(x, 0, 2, 8)
      g.fillRect(x, h - 8, 2, 8)
    }
    for (const y of ys) {
      g.fillRect(x0, y, 8, 2)
      g.fillRect(x0 + vw - 8, y, 8, 2)
    }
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
