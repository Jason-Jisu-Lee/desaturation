{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  const [tiles, grid] = location.hash.slice(1).split(','), now = { tiles: +(tiles || 1), grid: +(grid || 1) }
  const send = () => {
    history.replaceState(0, '', '#' + Object.values(now).join())
    game.contentWindow?.postMessage(now, '*')
    for (const b of nav.querySelectorAll('button')) b.classList.toggle('on', now[b.dataset.key] === +b.dataset.n)
  }
  const row = (key, title, names) => {
    const line = document.createElement('p')
    line.append(Object.assign(document.createElement('b'), { textContent: title }))
    for (const [name, n] of names) {
      const b = Object.assign(document.createElement('button'), { textContent: name, onclick: () => send(now[key] = n) })
      Object.assign(b.dataset, { key, n })
      line.append(b)
    }
    nav.append(line)
  }
  row('tiles', 'tiles', [1, 5, 25, 75, 125, 250].map(n => [n > 1 ? n + ' × ' + n : '1', n]))
  row('grid', 'empty grid', ['Now', '1 Soft', '2 Open', '3 Ghost', '4 Tray'].map((name, n) => [name, n]))
  addEventListener('message', send)
  document.body.append(game)
}
