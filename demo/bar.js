{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { allow: 'autoplay *', src: 'game.html?' + Date.now() })
  const [tiles, sound] = location.hash.slice(1).split(','), now = { tiles: +(tiles || 0), sound: +(sound || 1) }
  const send = again => {
    history.replaceState(0, '', '#' + Object.values(now).join())
    game.contentWindow?.postMessage({ ...now, again }, '*')
    for (const b of nav.querySelectorAll('button')) b.classList.toggle('on', now[b.dataset.key] === +b.dataset.n)
  }
  const row = (key, title, names, again) => {
    const line = document.createElement('p')
    line.append(Object.assign(document.createElement('b'), { textContent: title }))
    for (const [name, n] of names) {
      const b = Object.assign(document.createElement('button'), { textContent: name, onclick: () => { now[key] = n; send(again) } })
      Object.assign(b.dataset, { key, n })
      line.append(b)
    }
    nav.append(line)
  }
  row('sound', 'lap sound', [['None', 0], ['1 Tick', 1], ['2 Drip', 2], ['3 Wood', 3], ['4 Glass', 4], ['5 Thud', 5]], false)
  row('tiles', 'tiles', [['1', 0], ['5 × 5', 3], ['100 × 100', 29]], true)
  addEventListener('message', () => send(true))
  document.body.append(game)
}
