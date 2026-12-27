DEMO.short = n => {
  for (const [size, unit] of [[1e6, 'M'], [1e3, 'k']]) if (n >= (unit === 'k' ? 1e4 : size)) return +(Math.floor(n / size * 10) / 10).toFixed(n >= size * 100 ? 0 : 1) + unit
  return String(n)
}
DEMO.start = key => {
  const [hue, gain, base] = { 1: [28, 2, 1], 3: [1130, 12, 40], 10: [12300, 45, 400], 200: [1240000, 2, 40000] }[key]
  DEMO.hue = hue
  DEMO.gain = gain
  return DEMO.ups = [
    { name: 'Hue per lap', tip: 'More hue from every lap.', level: 3, cost: 20, hue: true },
    { name: 'Refresh rate', tip: 'Beams run faster.', level: 2, cost: 30 },
    { name: 'Beams', tip: 'One more beam on every pixel.', level: 1, cost: 50 },
    { name: 'Autorun', tip: 'Beams keep running on their own.', level: key === '1' ? 0 : 1, cost: 90, top: 1 },
    { name: 'Spread', tip: 'The drain spreads one pixel further.', level: 1, cost: 40, many: true },
    { name: 'Reach', tip: 'Each drained pixel starts one more neighbor.', level: 0, cost: 60, many: true },
    { name: 'Double lap', tip: 'A chance for a lap to count twice.', level: 0, cost: 150 },
  ].filter(u => key !== '1' || !u.many).map(u => ({ ...u, cost: u.cost * base }))
}
DEMO.update = () => {
  DEMO.root.querySelector('[data-hue]').innerHTML = DEMO.short(DEMO.hue).replace(/\d/g, '<i>$&</i>')
  for (const el of DEMO.root.querySelectorAll('[data-up]')) {
    const u = DEMO.ups[el.dataset.up], own = u.level === u.top, part = own ? 1 : Math.min(1, DEMO.hue / u.cost)
    el.setAttribute('aria-disabled', own || part < 1)
    el.classList.toggle('own', own)
    el.classList.toggle('can', !own && part === 1)
    el.style.setProperty('--p', Math.floor(part * 12) / 12)
    el.querySelector('i').textContent = u.level && u.top !== 1 ? u.level : ''
    el.querySelector('.cost').textContent = own ? '' : DEMO.short(u.cost)
  }
}
DEMO.earn = n => {
  DEMO.hue += n
  DEMO.update()
}
document.getElementById('screen').addEventListener('click', e => {
  const zoom = e.target.closest('[data-zoom]'), row = e.target.closest('[data-up]')
  if (zoom) return DEMO.view[zoom.dataset.zoom]()
  if (!row?.classList.contains('can')) return
  const u = DEMO.ups[row.dataset.up]
  DEMO.hue -= u.cost
  u.level++
  u.cost = Math.round(u.cost * 1.5)
  if (u.hue) DEMO.gain = Math.ceil(DEMO.gain * 1.4)
  DEMO.update()
  row.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 240, easing: 'steps(4)' })
})
