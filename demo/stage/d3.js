DEMO.add({
  id: 'd3',
  name: 'Gallery',
  css: `
.d3 { display: grid; grid-template: 64px minmax(0, 1fr) 64px 76px / minmax(0, 1fr); }
.d3 .dim { color: var(--dim); }
.d3 .top { display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; padding: 0 24px; border-bottom: 2px solid var(--edge); background: var(--panel); }
.d3 .purse { display: flex; align-items: baseline; gap: 8px; margin-top: 4px; }
.d3 .hue { font-size: 54px; line-height: 54px; }
.d3 .zoom { display: flex; gap: 8px; margin-top: 10px; }
.d3 .btn { padding: 6px 14px; border: 2px solid var(--outline); clip-path: var(--cut); }
.d3 .btn:hover { border-color: var(--text); }
.d3 .btn:active { background: var(--text); color: var(--bg); }
.d3 .btn:disabled { border-color: var(--edge); background: none; color: var(--gray2); cursor: default; }
.d3 .sq { width: 43px; padding: 6px 0; }
.d3 .pct { width: 72px; padding-top: 8px; text-align: center; }
.d3 [data-menu] { justify-self: end; margin-top: 10px; }
.d3 .frame { position: absolute; border: 2px solid var(--outline); background: var(--track); }
.d3 .rail { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); column-gap: 32px; padding: 4px 24px 0; }
.d3 .driver { display: grid; grid-template-columns: auto auto; align-content: start; justify-self: start; column-gap: 24px; }
.d3 .label { text-align: center; }
.d3 .voice { display: grid; grid-template-columns: 12px auto; align-content: start; justify-self: end; column-gap: 12px; max-width: 420px; color: var(--dim); }
.d3 .voice i { height: 12px; margin-top: 9px; background: var(--pink); }
.d3 .strip { border-top: 2px solid var(--edge); background: var(--panel); }
.d3 .ups { display: flex; width: max-content; max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.d3 .up { display: grid; grid-template-columns: 1fr auto; align-content: start; flex: none; height: 74px; padding: 10px 22px 0 24px; border-right: 2px solid var(--edge); text-align: left; }
.d3 .up:last-child { padding-right: 24px; border-right: 0; }
.d3 .float .up:first-child { padding-left: 22px; border-left: 2px solid var(--edge); }
.d3 .float .up:last-child { padding-right: 22px; border-right: 2px solid var(--edge); }
.d3 .tight .up { padding: 10px 8px 0 10px; }
.d3 .up .n { grid-column: 1 / 3; }
.d3 .up:hover { background: var(--gray3); }
.d3 .up:active { background: var(--text); color: var(--bg); }
.d3 .up:active .dim { color: var(--bg); }
.d3 .up:disabled { background: none; cursor: default; }
.d3 .up.no, .d3 .up.no .dim { color: var(--gray2); }
`,
  html: d => `
<header class="top">
  <div class="purse"><p class="hue">${d.hue}</p><p class="dim">hue</p></div>
  <div class="zoom">
    <button class="btn sq" data-zoom="out">-</button>
    <p class="pct" data-zoom-text></p>
    <button class="btn sq" data-zoom="in">+</button>
    <button class="btn" data-zoom="fit">Fit</button>
  </div>
  <button class="btn" data-menu>Menu</button>
</header>
<div data-board><i class="frame"></i></div>
<div class="rail">
  <div class="driver">
    <p class="dim">Driver</p><p>${d.order}</p>
    <p class="dim">Job ${d.job} of ${d.jobs}</p><p class="dim">${d.drained} of ${d.total} pixels drained</p>
  </div>
  <div class="label"><p>${d.name}</p><p class="dim">${d.total} pixels</p></div>
  <div class="voice"><i></i><p>${d.narration}</p></div>
</div>
<footer class="strip"><div class="ups">${d.upgrades.map(u => `
  <button class="up${u.owned || u.can ? '' : ' no'}"${u.can ? '' : ' disabled'}><span class="n">${u.name}</span><span class="dim">${u.owned ? 'On' : `Level ${u.level}`}</span><span>${u.owned ? '' : u.cost}</span></button>`).join('')}
</div></footer>`,
  background(g, w, h) {
    const top = 64, bottom = h - 140, s = 32, cx = Math.floor(w / 2) - 1, cy = top + Math.floor((bottom - top) / 2) - 1
    g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--edge')
    for (let y = cy % s; y < bottom - 8; y += s) for (let x = cx % s; x < w; x += s) if (y > top + 8) g.fillRect(x, y, 2, 2)
  },
  ready(root, d) {
    const mount = root.querySelector('[data-board]'), frame = mount.firstElementChild, ups = root.querySelector('.ups'), n = d.upgrades.length, pad = 24, cap = 280
    let seen = ''
    const span = (cells, c, s, view) => {
      const size = cells * c - s, o = Math.floor((view - size) / 2), a = Math.max(0, o - pad)
      return size > view ? [0, view] : [a, Math.min(view, o + size + pad) - a]
    }
    const place = () => {
      const c = DEMO.view.cell(), s = c >= 48 ? 4 : c >= 16 ? 2 : c >= 6 ? 1 : 0, key = [c, mount.clientWidth, mount.clientHeight].join()
      if (key === seen) return
      seen = key
      const [x, w] = span(d.w, c, s, mount.clientWidth), [y, h] = span(d.h, c, s, mount.clientHeight)
      frame.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`
      DEMO.snap()
    }
    const size = () => {
      const room = root.clientWidth, each = Math.floor(room / n), w = Math.max(152, Math.min(cap, each)), spare = room - w * n
      ups.classList.toggle('float', each > cap)
      ups.classList.toggle('tight', w < 178)
      ups.style.marginLeft = (each > cap ? Math.floor(spare / 2) : 0) + 'px'
      ;[...ups.children].forEach((el, i) => el.style.width = w + (w === each && i < spare ? 1 : 0) + 'px')
    }
    new MutationObserver(place).observe(root.querySelector('[data-zoom-text]'), { childList: true })
    new ResizeObserver(() => {
      size()
      place()
    }).observe(root)
    size()
    place()
  },
})
