DEMO.add({
  id: 'd1',
  name: 'Bar and dock',
  css: `
.d1 { display: grid; grid-template: 64px minmax(0, 1fr) 39px 100px / minmax(0, 1fr); }
.d1 .dim { color: var(--dim); }
.d1 .top { display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; padding: 0 24px; border-bottom: 2px solid var(--edge); }
.d1 .purse { display: flex; align-items: baseline; gap: 8px; margin-top: 4px; }
.d1 .hue { font-size: 54px; line-height: 54px; }
.d1 .driver { display: grid; grid-template-columns: auto auto; column-gap: 24px; margin-top: 4px; }
.d1 .tools { display: flex; gap: 8px; justify-self: end; margin-top: 10px; }
.d1 .btn { padding: 6px 14px; border: 2px solid var(--outline); clip-path: var(--cut); }
.d1 .btn:hover { border-color: var(--text); }
.d1 .btn:active { background: var(--text); color: var(--bg); }
.d1 .btn:disabled { border-color: var(--edge); background: none; color: var(--gray2); cursor: default; }
.d1 .sq { width: 43px; padding: 6px 0; }
.d1 .pct { width: 72px; padding-top: 8px; text-align: center; }
.d1 [data-menu] { margin-left: 16px; }
.d1 .plate { position: absolute; background: var(--track); }
.d1 .voice { padding-top: 6px; color: var(--purple); text-align: center; white-space: nowrap; }
.d1 .dock { padding: 12px 24px 0; border-top: 2px solid var(--edge); }
.d1 .ups { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
.d1 .up { display: grid; grid-template-columns: 1fr auto; align-content: start; flex: none; width: 168px; height: 74px; padding: 8px 14px; border: 2px solid var(--outline); clip-path: var(--cut); text-align: left; }
.d1 .tight .up { padding: 8px; }
.d1 .up .n { grid-column: 1 / 3; }
.d1 .up:hover { border-color: var(--text); }
.d1 .up:active { background: var(--text); color: var(--bg); }
.d1 .up:active .dim { color: var(--bg); }
.d1 .up:disabled { border-color: var(--edge); background: none; cursor: default; }
.d1 .up.no, .d1 .up.no .dim { color: var(--gray2); }
`,
  html: d => `
<header class="top">
  <div class="purse"><p class="hue">${d.hue}</p><p class="dim">hue</p></div>
  <div class="driver">
    <p class="dim">Driver</p><p>${d.order}</p>
    <p class="dim">Job ${d.job} of ${d.jobs}</p><p class="dim">${d.drained} of ${d.total} pixels drained</p>
  </div>
  <div class="tools">
    <button class="btn sq" data-zoom="out">-</button>
    <p class="pct" data-zoom-text></p>
    <button class="btn sq" data-zoom="in">+</button>
    <button class="btn" data-zoom="fit">Fit</button>
    <button class="btn" data-menu>Menu</button>
  </div>
</header>
<div data-board><i class="plate"></i></div>
<p class="voice">${d.narration}</p>
<footer class="dock"><div class="ups">${d.upgrades.map(u => `
  <button class="up${u.owned || u.can ? '' : ' no'}"${u.can ? '' : ' disabled'}><span class="n">${u.name}</span><span class="dim">${u.owned ? 'On' : `Level ${u.level}`}</span><span>${u.owned ? '' : u.cost}</span></button>`).join('')}
</div></footer>`,
  background(g, w, h) {
    g.fillStyle = 'rgba(255,255,255,0.035)'
    for (let y = 3; y < h; y += 4) g.fillRect(0, y, w, 1)
  },
  ready(root, d) {
    const mount = root.querySelector('[data-board]'), plate = mount.firstElementChild, ups = root.querySelector('.ups'), n = d.upgrades.length, pad = 12, cap = 264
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
      plate.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`
      DEMO.snap()
    }
    const size = () => {
      const gap = n > 8 ? 4 : 8, room = root.clientWidth - 48 - gap * (n - 1), each = Math.floor(room / n), w = Math.max(152, Math.min(cap, each)), spare = room - w * n
      ups.classList.toggle('tight', w < 160)
      ups.style.gap = gap + 'px'
      ups.style.paddingLeft = (each > cap ? Math.floor(spare / 2) : 0) + 'px'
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
