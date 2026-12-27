{
  const bar = document.getElementById('bar'), s = DEMO.state, hash = location.hash.slice(1).split(',')
  const pick = list => list.map((o, i) => [i, `${i + 1} ${o.name ?? o}`])
  const rows = [
    ['Feel', 'feel', [['now', '1 Now'], ['one', '2 One pixel size']]],
    ['Spark', 'spark', pick(DEMO.sparks)],
    ['Size', 'size', pick(DEMO.sizes)],
    ['Board', 'board', [['1', '1 x 1'], ['3', '3 x 3'], ['10', '10 x 10'], ['200', '200 x 200']]],
    ['Beams on', 'run', [['some', 'A few pixels'], ['all', 'Every pixel']]],
    ['Color', 'drift', [['slow', 'Two minutes round'], ['fast', 'Sped up, to preview']]],
  ]
  rows.forEach(([, key, options], i) => {
    const hit = options.find(o => String(o[0]) === hash[i])
    if (hit) s[key] = hit[0]
  })
  const bare = hash[6] === 'bare'
  document.body.classList.toggle('bare', bare)
  const mark = () => {
    history.replaceState(0, '', '#' + rows.map(r => s[r[1]]).join() + (bare ? ',bare' : ''))
    document.body.classList.toggle('nobar', !s.bar)
    for (const b of bar.querySelectorAll('[data-key]')) b.classList.toggle('on', String(s[b.dataset.key]) === b.dataset.value)
  }
  DEMO.set = change => {
    Object.assign(s, change)
    mark()
    if ('board' in change || 'run' in change || 'feel' in change) DEMO.show()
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
