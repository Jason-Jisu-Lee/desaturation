{
  const bar = document.getElementById('bar'), s = DEMO.state, hash = location.hash.slice(1).split(',')
  const rows = [
    ['Board', 'board', [['1', '1 x 1'], ['3', '3 x 3'], ['10', '10 x 10'], ['30', '30 x 30']]],
    ['Background', 'back', ['Still', 'Flow', 'Breathe', 'Swell'].map((n, i) => [i, `${i + 1} ${n}`])],
  ]
  rows.forEach(([, key, options], i) => s[key] = (options.find(o => String(o[0]) === hash[i]) ?? [s[key]])[0])
  document.body.classList.toggle('bare', hash[2] === 'bare')
  DEMO.set = change => {
    Object.assign(s, change)
    history.replaceState(0, '', '#' + s.board + ',' + s.back + (hash[2] === 'bare' ? ',bare' : ''))
    for (const b of bar.querySelectorAll('button')) b.classList.toggle('on', String(s[b.dataset.key]) === b.dataset.value)
    if ('board' in change) DEMO.show()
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
  addEventListener('resize', () => DEMO.fit())
  Promise.all([document.fonts.load('37px "Jersey 10"'), DEMO.load()]).then(() => {
    DEMO.set({ board: s.board })
    document.body.dataset.ready = 1
  })
}
