{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  const [tiles, place, lap, beam] = location.hash.slice(1).split(','), now = { tiles: +(tiles || 3), place: +(place || 0), lap: +(lap || 0), beam: +(beam || 1) }
  const send = again => {
    history.replaceState(0, '', '#' + Object.values(now).join())
    game.contentWindow?.postMessage({ ...now, again }, '*')
    for (const b of nav.querySelectorAll('button')) b.classList.toggle('on', now[b.dataset.key] === +b.dataset.n)
  }
  const row = (key, title, names, again) => {
    const line = document.createElement('p')
    line.append(Object.assign(document.createElement('b'), { textContent: title }))
    names.forEach((name, n) => {
      const b = Object.assign(document.createElement('button'), { textContent: name, onclick: () => { now[key] = n; send(again) } })
      Object.assign(b.dataset, { key, n })
      line.append(b)
    })
    nav.append(line)
  }
  row('tiles', 'tiles', ['1', '3 × 3', '5 × 5', '100 × 100'], true)
  row('place', 'placing', ['1 Drop', '2 Grow', '3 Storm', '4 Deal'], true)
  row('lap', 'lap', ['Beam (now)', '1 Layers', '2 Whirlpool', '3 Siphon', '4 Burn'], false)
  row('beam', 'beam color', ['1 White', '2 Tile', '3 Gold', '4 Drain'], false)
  addEventListener('message', () => send(true))
  document.body.append(game)
}
