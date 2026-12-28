{
  const nav = document.querySelector('nav'), game = Object.assign(document.createElement('iframe'), { src: 'game.html?' + Date.now() })
  let now = +location.hash.slice(1) || 1
  const pick = n => {
    history.replaceState(0, '', '#' + (now = n))
    game.contentWindow?.postMessage(n, '*')
    ;[...nav.children].forEach((b, i) => b.classList.toggle('on', i + 1 === n))
  }
  ;['Hover box', 'Beside the bar', 'Under the bar', 'Squares'].forEach((name, i) => nav.appendChild(Object.assign(document.createElement('button'), { textContent: i + 1 + ' ' + name, onclick: () => pick(i + 1) })))
  addEventListener('message', () => pick(now))
  document.body.append(game)
}
