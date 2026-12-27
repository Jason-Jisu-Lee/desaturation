{
  const bar = document.getElementById('bar'), s = DEMO.state, hash = location.hash.slice(1).split(',')
  const pick = list => list.map((o, i) => [i, `${i + 1} ${o.name}`])
  const rows = [
    ['Fly', 'fly', pick(DEMO.flies)],
    ['Lap', 'lap', pick(DEMO.laps)],
    ['Color', 'theme', pick(DEMO.themes)],
    ['Panel', 'panel', pick(DEMO.panels)],
    ['Board', 'board', [['1', '1 x 1'], ['3', '3 x 3'], ['10', '10 x 10']]],
  ]
  if (DEMO.themes[hash[0] - 1]) s.theme = hash[0] - 1
  if (DEMO.laps[hash[1] - 1]) s.lap = hash[1] - 1
  if (DEMO.panels[hash[2] - 1]) s.panel = hash[2] - 1
  if (['1', '3', '10'].includes(hash[3])) s.board = hash[3]
  if (DEMO.flies[hash[4] - 1]) s.fly = hash[4] - 1
  const bare = hash[5] === 'bare'
  document.body.classList.toggle('bare', bare)
  const mark = () => {
    history.replaceState(0, '', `#${s.theme + 1},${s.lap + 1},${s.panel + 1},${s.board},${s.fly + 1}${bare ? ',bare' : ''}`)
    document.body.classList.toggle('nobar', !s.bar)
    for (const b of bar.querySelectorAll('[data-key]')) b.classList.toggle('on', String(s[b.dataset.key]) === b.dataset.value)
  }
  DEMO.set = change => {
    Object.assign(s, change)
    mark()
    if ('board' in change) DEMO.show()
    else if ('bar' in change) DEMO.fit()
    else DEMO.look()
  }
  for (const [label, key, options] of rows) {
    bar.appendChild(document.createElement('b')).textContent = label
    for (const [value, text] of options) {
      const b = bar.appendChild(document.createElement('button'))
      b.textContent = text
      b.dataset.key = key
      b.dataset.value = value
      b.onclick = () => DEMO.set({ [key]: value })
    }
  }
  bar.appendChild(document.createElement('b'))
  bar.appendChild(document.createElement('button')).textContent = 'Hide this bar'
  bar.lastChild.onclick = () => DEMO.set({ bar: false })
  document.getElementById('unhide').onclick = () => DEMO.set({ bar: true })
  addEventListener('resize', () => DEMO.fit())
  Promise.all([document.fonts.load('37px "Jersey 10"'), DEMO.load()]).then(() => {
    DEMO.set({ board: s.board })
    document.body.dataset.ready = 1
  })
}
