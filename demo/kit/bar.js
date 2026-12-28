{
  const bar = document.getElementById('bar'), s = DEMO.state, hash = location.hash.slice(1).split(',')
  const rows = [
    ['Hue per lap', 'hue', [1, 3, 7, 25, 100, 500, 5000].map(n => [n, DEMO.short(n)])],
    ['Board', 'board', [['1', '1 x 1'], ['3', '3 x 3'], ['10', '10 x 10'], ['30', '30 x 30']]],
    ['Beams on', 'run', [['some', 'A few pixels'], ['all', 'Every pixel']]],
    ['Background', 'back', ['Now', 'Flow', 'Breathe', 'Swell'].map((n, i) => [i, `${i + 1} ${n}`])],
    ['Color', 'color', [['stage', '1 One per stage'], ['midnight', '2 Midnight only']]],
  ]
  rows.forEach(([, key, options], i) => {
    const hit = options.find(o => String(o[0]) === hash[i])
    if (hit) s[key] = hit[0]
  })
  const bare = hash[5] === 'bare'
  document.body.classList.toggle('bare', bare)
  const mark = () => {
    history.replaceState(0, '', '#' + rows.map(r => s[r[1]]).join() + (bare ? ',bare' : ''))
    document.body.classList.toggle('nobar', !s.bar)
    for (const b of bar.querySelectorAll('[data-key]')) b.classList.toggle('on', String(s[b.dataset.key]) === b.dataset.value)
  }
  DEMO.set = change => {
    Object.assign(s, change)
    mark()
    if ('hue' in change) DEMO.gain = s.hue
    if ('board' in change || 'run' in change) DEMO.show()
    else if ('color' in change) DEMO.look()
    else if ('bar' in change) DEMO.fit()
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
