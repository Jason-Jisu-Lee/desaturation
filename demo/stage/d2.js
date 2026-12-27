DEMO.add({
  id: 'd2',
  name: 'Top toolbar',
  css: `
.d2 { display: grid; grid-template: 103px minmax(0, 1fr) 76px / minmax(0, 1fr); }
.d2 .dim { color: var(--dim); }
.d2 .bar { display: flex; border-bottom: 2px solid var(--edge); background: var(--bg); }
.d2 .purse { flex: 1 0 144px; padding: 10px 0 0 24px; }
.d2 .hue { margin: -6px 0 6px; font-size: 54px; line-height: 54px; }
.d2 .ups { display: flex; flex: 0 1 auto; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.d2 .up { display: flex; flex-direction: column; flex: none; width: 160px; height: 101px; padding: 10px 0 0 14px; border-left: 2px solid var(--edge); text-align: left; }
.d2 .tight .up { padding-left: 8px; }
.d2 .up:hover { background: var(--edge); }
.d2 .up:active { background: var(--text); color: var(--bg); }
.d2 .up:active .dim { color: var(--bg); }
.d2 .up:disabled { background: none; cursor: default; }
.d2 .up.no, .d2 .up.no .dim { color: var(--gray2); }
.d2 .status { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; border-top: 2px solid var(--edge); background: var(--bg); }
.d2 .driver { display: grid; grid-template-columns: auto auto; align-content: start; column-gap: 24px; padding: 10px 24px 0; }
.d2 .voice { padding: 10px 24px 0; border-left: 2px solid var(--edge); border-right: 2px solid var(--edge); color: var(--purple); }
.d2 .tools { display: flex; align-items: start; gap: 8px; padding: 16px 24px 0; }
.d2 .btn { padding: 6px 14px; border: 2px solid var(--outline); clip-path: var(--cut); }
.d2 .btn:hover { border-color: var(--text); }
.d2 .btn:active { background: var(--text); color: var(--bg); }
.d2 .btn:disabled { border-color: var(--edge); background: none; color: var(--gray2); cursor: default; }
.d2 .sq { width: 43px; padding: 6px 0; }
.d2 .pct { width: 72px; padding-top: 8px; text-align: center; }
.d2 [data-menu] { margin-left: 16px; }
`,
  html: d => `
<header class="bar">
  <div class="purse"><p class="hue">${d.hue}</p><p class="dim">hue</p></div>
  <div class="ups">${d.upgrades.map(u => `
    <button class="up${u.owned || u.can ? '' : ' no'}"${u.can ? '' : ' disabled'}><span>${u.name}</span><span class="dim">${u.owned ? 'On' : `Level ${u.level}`}</span><span>${u.owned ? '' : u.cost}</span></button>`).join('')}
  </div>
</header>
<div data-board></div>
<footer class="status">
  <div class="driver">
    <p class="dim">Driver</p><p>${d.order}</p>
    <p class="dim">Job ${d.job} of ${d.jobs}</p><p class="dim">${d.drained} of ${d.total} pixels drained</p>
  </div>
  <p class="voice">${d.narration}</p>
  <div class="tools">
    <button class="btn sq" data-zoom="out">-</button>
    <p class="pct" data-zoom-text></p>
    <button class="btn sq" data-zoom="in">+</button>
    <button class="btn" data-zoom="fit">Fit</button>
    <button class="btn" data-menu>Menu</button>
  </div>
</footer>`,
  background(g, w, h) {
    const look = getComputedStyle(document.documentElement), top = 103, bottom = h - 76, s = 16
    const x0 = Math.floor(w / 2) % (s * 2) - s * 2, y0 = top + Math.floor((bottom - top) / 2) % (s * 2) - s * 2
    g.fillStyle = look.getPropertyValue('--panel')
    g.fillRect(0, top, w, bottom - top)
    g.fillStyle = look.getPropertyValue('--track')
    g.beginPath()
    g.rect(0, top, w, bottom - top)
    g.clip()
    for (let y = y0, j = 0; y < bottom; y += s, j++) for (let x = x0 + j % 2 * s; x < w; x += s * 2) g.fillRect(x, y, s, s)
  },
  ready(root, d) {
    const ups = root.querySelector('.ups'), text = root.querySelector('[data-zoom-text]'), n = d.upgrades.length
    let seen = text.textContent
    const size = () => {
      const even = Math.floor(root.clientWidth / (n + 1)), w = even >= 152 ? even : Math.max(148, Math.floor((root.clientWidth - 144) / n))
      ups.classList.toggle('tight', w < 160)
      for (const el of ups.children) el.style.width = w + 'px'
      DEMO.snap()
    }
    new MutationObserver(() => {
      if (text.textContent === seen) return
      seen = text.textContent
      DEMO.snap()
    }).observe(text, { childList: true })
    new ResizeObserver(size).observe(root)
    size()
  },
})
