{
  const bar = document.getElementById('bar'), s = DEMO.state, hash = location.hash.slice(1).split(',')
  const rows = [
    ['Layout', 'layout', DEMO.layouts.map(o => [o.id, `${'abcd'.indexOf(o.id[0]) * 3 + +o.id[1]} ${o.name}`])],
    ['Board', 'board', [['3', '3 x 3'], ['10', '10 x 10'], ['500', '500 x 500']]],
    ['Screen', 'screen', [['fill', 'This window'], ['1080', '1920 x 1080'], ['720', '1280 x 720']]],
    ['Grid', 'grid', DEMO.grids.map((g, i) => [g.id, i ? `${i} ${g.name}` : g.name])],
    ['Beam', 'beam', [['0', 'Off'], ['1', 'On'], ['2', 'Every pixel']]],
  ]
  s.layout = DEMO.layouts.some(o => o.id === hash[0]) ? hash[0] : DEMO.layouts[0]?.id
  if (DEMO.pictures[hash[1]]) s.board = hash[1]
  if (hash[2] === 'fill' || DEMO.sizes[hash[2]]) s.screen = hash[2]
  if (DEMO.grids.some(g => g.id === hash[3])) s.grid = hash[3]
  if (['0', '1', '2'].includes(hash[4])) s.beam = hash[4]
  s.bar = hash[5] !== 'nobar'
  const bare = hash[5] === 'bare'
  document.body.classList.toggle('bare', bare)
  const mark = () => {
    history.replaceState(0, '', `#${s.layout},${s.board},${s.screen},${s.grid},${s.beam}${bare ? ',bare' : s.bar ? '' : ',nobar'}`)
    document.body.classList.toggle('nobar', !s.bar)
    for (const b of bar.querySelectorAll('[data-key]')) b.classList.toggle('on', s[b.dataset.key] === b.dataset.value)
  }
  DEMO.set = change => {
    const look = DEMO.view && Object.keys(change).every(k => k === 'grid' || k === 'beam')
    Object.assign(s, change)
    mark()
    if (look) return DEMO.view.look()
    DEMO.fit()
    DEMO.show()
  }
  rows.forEach(([label, key, options], i) => {
    if (i === 3) bar.appendChild(document.createElement('hr'))
    bar.appendChild(document.createElement('b')).textContent = label
    for (const [value, text] of options) {
      const b = bar.appendChild(document.createElement('button'))
      b.textContent = text
      b.dataset.key = key
      b.dataset.value = value
      b.onclick = () => DEMO.set({ [key]: value })
    }
  })
  bar.appendChild(document.createElement('b'))
  bar.appendChild(document.createElement('button')).textContent = 'Hide this bar'
  bar.lastChild.onclick = () => DEMO.set({ bar: false })
  bar.appendChild(document.createElement('i'))
  document.getElementById('unhide').onclick = () => DEMO.set({ bar: true })
  addEventListener('resize', () => {
    DEMO.fit()
    DEMO.paint()
    DEMO.snap()
  })
  Promise.all([document.fonts.load('27px "Jersey 15"'), DEMO.load()]).then(() => {
    DEMO.fit()
    DEMO.show()
    mark()
    document.body.dataset.ready = 1
  })
}
