{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  let now = location.hash ? +location.hash.slice(1) || 0 : 1
  const pick = n => {
    history.replaceState(0, '', '#' + (now = n))
    game.contentWindow?.postMessage(n, '*')
    ;[...nav.children].forEach((b, i) => b.classList.toggle('on', i === n))
  }
  ;['Now', '1 Scan', '2 Clock', '3 Grey', '4 Press', '5 Fill'].forEach((name, i) => nav.append(Object.assign(document.createElement('button'), { textContent: name, onclick: () => pick(i) })))
  addEventListener('message', () => pick(now))
  document.body.append(game)
}
