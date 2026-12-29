{
  const nav = document.querySelector('nav'), game = document.createElement('iframe'), open = picks.filter(p => !p.picked), saved = location.hash.slice(1).split(',').map(Number), now = { tiles: saved[0] || 1 }
  open.forEach((p, i) => now[p.key] = saved[i + 1] ?? p.start)
  now.front = saved[open.length + 1] ?? +open.every(p => p.front)
  const show = () => game.src = `game.html?${now.front ? 'front' : ''}${Date.now()}`
  const send = key => {
    history.replaceState(0, '', '#' + Object.values(now).join())
    game.contentWindow?.postMessage({ ...now, key }, '*')
    for (const b of nav.querySelectorAll('button')) b.classList.toggle('on', +b.dataset.front === now.front && now[b.dataset.key] === +b.dataset.n)
  }
  const row = (key, title, names, front = 0, tiles) => {
    const line = document.createElement('p')
    line.append(Object.assign(document.createElement('b'), { textContent: title }))
    for (const [name, n] of names) {
      const b = Object.assign(document.createElement('button'), {
        textContent: name,
        onclick() {
          const away = now.front !== front
          Object.assign(now, { [key]: n, front }, tiles && { tiles })
          if (away) show()
          else send(key)
        },
      })
      Object.assign(b.dataset, { key, n, front })
      line.append(b)
    }
    nav.append(line)
  }
  row('tiles', 'grid', [1, 3, 5, 25, 75, 125, 250].map(n => [n > 1 ? n + ' × ' + n : '1', n]))
  for (const p of open) row(p.key, p.title, p.options.map((name, n) => [name, n]), +!!p.front, p.tiles)
  addEventListener('message', () => send())
  show()
  document.body.append(game)
}
