{
  const MOVE = 7.5, stops = [[0, 20], [1, 3], [2, 3], [3, 12], [4, 4], [3, 12], [2, 3], [1, 3]]
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  const blend = (a, b, k) => Array.isArray(a) ? a.map((v, i) => blend(v, b[i], k)) : typeof a === 'number' ? a + (b - a) * k : '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('')
  let last
  DEMO.drift = fresh => {
    const fast = DEMO.state.drift === 'fast', t = performance.now() / 1000 * (fast ? 10 : 1), step = Math.floor(t * 4)
    if (!fresh && step === last) return
    last = step
    let at = t % 120, i = 0
    while (at >= stops[i][1] + MOVE) at -= stops[i++][1] + MOVE
    const k = Math.max(0, at - stops[i][1]) / MOVE, a = DEMO.themes[stops[i][0]], b = DEMO.themes[stops[(i + 1) % stops.length][0]], el = document.getElementById('screen')
    const now = DEMO.theme = {}
    for (const key of ['bg', 'text', 'dim', 'off', 'line', 'accent', 'tint', 'ramp']) now[key] = blend(a[key], b[key], k * k * (3 - 2 * k))
    for (const key of ['bg', 'text', 'dim', 'off', 'line', 'accent']) el.style.setProperty('--' + key, now[key])
    el.style.setProperty('--panel', now.bg + 'e0')
    DEMO.back.use(now)
    DEMO.view.inks(now.tint)
  }
}
