{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  const [panel, beam] = location.hash.slice(1).split(','), now = { panel: +panel || 1, beam: +beam || 1 }
  const send = () => {
    history.replaceState(0, '', '#' + now.panel + ',' + now.beam)
    game.contentWindow?.postMessage(now, '*')
    for (const b of nav.querySelectorAll('button')) b.classList.toggle('on', now[b.dataset.key] === +b.dataset.n)
  }
  const row = (key, names) => {
    nav.append(Object.assign(document.createElement('b'), { textContent: key }))
    names.forEach((name, i) => {
      const b = Object.assign(document.createElement('button'), { textContent: i + 1 + ' ' + name, onclick: () => send(now[key] = i + 1) })
      Object.assign(b.dataset, { key, n: i + 1 })
      nav.append(b)
    })
  }
  row('panel', ['Outline', 'Fill', 'Raised', 'List', 'Tiles'])
  row('beam', ['White', 'Tile', 'Gold', 'Drain'])
  addEventListener('message', send)
  document.body.append(game)
}
