import './front.css'

const squares = [
  ['D', 'background:#f04f78'], ['E', 'background:#f79617'], ['S', 'background:#f9c22b'], ['A', 'background:#91db69'],
  ['T', 'background:#30e1b9'], ['U', 'background:#4d9be6'], ['R', 'background:#a884c0'], ['A', 'background:#9a8fa6'],
  ['T', 'background:#7d7d86'], ['I', 'background:#55555c;color:#ecebe6'], ['O', 'background:#303036;color:#ecebe6'],
  ['N', 'background:#121216;color:#9a9aa3;border:2px solid #2a2a33'],
]

export function front(play: () => void) {
  const el = document.createElement('main')
  el.className = 'front'
  el.innerHTML = `<h1 aria-label="Desaturation">${squares.map(([c, s]) => `<span style="${s}">${c}</span>`).join('')}</h1>
<p>Placeholder, placeholder, placeholder.</p>
<nav><button class="primary">Start</button><button>Quit</button></nav>`
  const [first, second] = el.querySelectorAll('button')
  first.onclick = play
  second.onclick = () => close()
  return el
}
