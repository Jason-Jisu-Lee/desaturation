{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  const hash = location.hash.slice(1).split(','), now = { panel: +hash[0] || 1, start: +hash[1] || 1 }
  const send = replay => {
    history.replaceState(0, '', '#' + now.panel + ',' + now.start)
    game.contentWindow?.postMessage({ ...now, replay }, '*')
    for (const b of nav.querySelectorAll('button')) b.classList.toggle('on', now[b.dataset.key] === +b.dataset.n)
  }
  const row = (label, key, names) => {
    nav.append(Object.assign(document.createElement('b'), { textContent: label }))
    names.forEach((name, i) => {
      const b = Object.assign(document.createElement('button'), { textContent: i + 1 + ' ' + name })
      Object.assign(b.dataset, { key, n: i + 1 })
      b.onclick = () => send((now[key] = i + 1) && key === 'start')
      nav.append(b)
    })
  }
  row('Upgrades', 'panel', ['Lines (now)', 'Keys', 'Fill', 'Ring', 'Blocks'])
  row('Beam start', 'start', ['Light up', 'Push in', 'Gather'])
  addEventListener('message', () => send(false))
  document.body.append(game)
}
