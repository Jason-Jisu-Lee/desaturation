{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  const open = picks.filter(p => !p.picked), saved = location.hash.slice(1).split(',').map(Number), now = { tiles: saved[0] || 5 }
  open.forEach((p, i) => now[p.key] = saved[i + 1] ?? p.start)
  const send = again => {
    history.replaceState(0, '', '#' + Object.values(now).join())
    game.contentWindow?.postMessage({ ...now, again }, '*')
    for (const b of nav.querySelectorAll('button')) b.classList.toggle('on', now[b.dataset.key] === +b.dataset.n)
  }
  const row = (key, title, names) => {
    const line = document.createElement('p')
    line.append(Object.assign(document.createElement('b'), { textContent: title }))
    for (const [name, n] of names) {
      const b = Object.assign(document.createElement('button'), {
        textContent: name,
        onclick() {
          now[key] = n
          if (key === 'opening') now.tiles = 1
          send(key)
        },
      })
      Object.assign(b.dataset, { key, n })
      line.append(b)
    }
    nav.append(line)
  }
  row('tiles', 'grid', [1, 5, 25, 75, 125, 250].map(n => [n > 1 ? n + ' × ' + n : '1', n]))
  for (const p of open) row(p.key, p.title, p.options.map((name, n) => [name, n]))
  addEventListener('message', () => send(now.tiles > 1 ? 'tiles' : 'opening'))
  document.body.append(game)
}
