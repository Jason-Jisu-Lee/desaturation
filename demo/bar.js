{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  const [lap, beam] = location.hash.slice(1).split(','), now = { lap: +(lap || 1), beam: +(beam || 1) }
  const send = () => {
    history.replaceState(0, '', '#' + now.lap + ',' + now.beam)
    game.contentWindow?.postMessage(now, '*')
    for (const b of nav.querySelectorAll('button')) b.classList.toggle('on', now[b.dataset.key] === +b.dataset.n)
  }
  const row = (key, title, names) => {
    nav.append(Object.assign(document.createElement('b'), { textContent: title }))
    names.forEach((name, n) => {
      const b = Object.assign(document.createElement('button'), { textContent: name, onclick: () => send(now[key] = n) })
      Object.assign(b.dataset, { key, n })
      nav.append(b)
    })
  }
  row('lap', 'lap', ['Beam (now)', '1 Layers', '2 Whirlpool', '3 Siphon', '4 Burn'])
  row('beam', 'beam color', ['1 White', '2 Tile', '3 Gold', '4 Drain'])
  addEventListener('message', send)
  document.body.append(game)
}
