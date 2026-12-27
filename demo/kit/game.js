DEMO.short = n => {
  for (const [size, unit] of [[1e6, 'M'], [1e3, 'k']]) if (n >= (unit === 'k' ? 1e4 : size)) return +(Math.floor(n / size * 10) / 10).toFixed(n >= size * 100 ? 0 : 1) + unit
  return String(n)
}
DEMO.start = key => {
  const [hue, gain, base] = { 1: [28, 2, 1], 3: [1130, 12, 40], 10: [12300, 45, 400] }[key]
  DEMO.hue = hue
  DEMO.gain = gain
  return DEMO.ups = [
    { name: 'Hue per lap', icon: 'drop', color: '#f04f78', level: 3, cost: 20 },
    { name: 'Refresh rate', icon: 'fast', color: '#f79617', level: 2, cost: 30 },
    { name: 'Beams', icon: 'beams', color: '#f9c22b', level: 1, cost: 50 },
    { name: 'Autorun', icon: 'play', color: '#91db69', level: key === '1' ? 0 : 1, cost: 90, top: 1 },
    { name: 'Spread', icon: 'spread', color: '#30e1b9', level: 1, cost: 40, many: true },
    { name: 'Reach', icon: 'reach', color: '#4d9be6', level: 0, cost: 60, many: true },
    { name: 'Double lap', icon: 'twice', color: '#a884c0', level: 0, cost: 150 },
  ].filter(u => key !== '1' || !u.many).map(u => ({ ...u, cost: u.cost * base }))
}
DEMO.update = () => {
  DEMO.root.querySelector('[data-hue]').textContent = DEMO.short(DEMO.hue)
  for (const el of DEMO.root.querySelectorAll('[data-up]')) {
    const u = DEMO.ups[el.dataset.up], own = u.level === u.top, part = own ? 1 : Math.min(1, DEMO.hue / u.cost)
    el.disabled = own || part < 1
    el.classList.toggle('own', own)
    el.classList.toggle('can', !own && part === 1)
    el.style.setProperty('--p', Math.floor(part * 12) / 12)
    el.querySelector('.lv').textContent = own ? 'On' : 'Level ' + u.level
    el.querySelector('.cost').textContent = DEMO.short(u.cost)
  }
}
DEMO.earn = n => {
  DEMO.hue += n
  DEMO.update()
  DEMO.root.querySelector('[data-hue]').animate([{ color: DEMO.theme.accent, translate: '0 -6px' }, { color: DEMO.theme.accent, translate: '0 0', offset: 0.4 }, { color: DEMO.theme.text }], { duration: 360, easing: 'steps(3)' })
}
document.getElementById('screen').addEventListener('click', e => {
  const zoom = e.target.closest('[data-zoom]'), row = e.target.closest('[data-up]')
  if (zoom) return DEMO.view[zoom.dataset.zoom]()
  if (!row) return
  const u = DEMO.ups[row.dataset.up]
  DEMO.hue -= u.cost
  u.level++
  u.cost = Math.round(u.cost * 1.5)
  if (u.icon === 'drop') DEMO.gain = Math.ceil(DEMO.gain * 1.4)
  DEMO.update()
  row.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 240, easing: 'steps(4)' })
})
