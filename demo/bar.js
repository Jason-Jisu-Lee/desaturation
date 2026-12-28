{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  const pick = n => {
    history.replaceState(0, '', '#' + n)
    game.contentWindow?.postMessage(n, '*')
    ;[...nav.children].forEach((b, i) => b.classList.toggle('on', i + 1 === n))
  }
  let now = +location.hash.slice(1) || 1
  ;['Lines (now)', 'Keys', 'Fill', 'Ring', 'Blocks'].forEach((name, i) => nav.appendChild(Object.assign(document.createElement('button'), { textContent: i + 1 + ' ' + name, onclick: () => pick(now = i + 1) })))
  addEventListener('message', () => pick(now))
  document.body.append(game)
}
