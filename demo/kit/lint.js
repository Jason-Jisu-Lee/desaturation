DEMO.lint = () => {
  const root = DEMO.root, d = DEMO.data, out = [], el = document.getElementById('screen'), W = el.offsetWidth, H = el.offsetHeight
  const box = el.getBoundingClientRect(), s = DEMO.scale, text = root.textContent
  const name = e => `<${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().replace(/\s+/g, '.') : ''}> "${e.textContent.trim().slice(0, 24)}"`
  const rect = e => {
    const r = e.getBoundingClientRect()
    return [(r.x - box.x) / s, (r.y - box.y) / s, r.width / s, r.height / s]
  }
  const clipped = e => {
    for (let p = e.parentElement; p && p !== el; p = p.parentElement) if (getComputedStyle(p).overflow !== 'visible') return true
    return false
  }
  const need = [['hue amount', d.hue], ['driver order', d.order], ['narration', d.narration], ...d.upgrades.map(u => ['upgrade ' + u.name, u.name])]
  for (const [what, value] of need) if (!text.includes(value)) out.push(`missing ${what}: "${value}"`)
  for (const pick of ['[data-board]', '[data-zoom="in"]', '[data-zoom="out"]', '[data-zoom="fit"]', '[data-menu]']) if (!root.querySelector(pick)) out.push(`missing ${pick}`)
  if (/[\u2014\u2013]/.test(text)) out.push('dash character in text: use plain words')
  for (const e of root.querySelectorAll('*')) {
    const cs = getComputedStyle(e), [x, y, w, h] = rect(e), at = DEMO.where(e)
    if (cs.display === 'none' || e.matches('canvas.bg')) continue
    if (!clipped(e) && w && h && (x < -0.5 || y < -0.5 || x + w > W + 0.5 || y + h > H + 0.5)) out.push(`outside the screen: ${name(e)} at ${Math.round(x)},${Math.round(y)} size ${Math.round(w)}x${Math.round(h)}`)
    if (parseFloat(cs.borderTopLeftRadius)) out.push(`rounded corner: ${name(e)}`)
    if (!at || at[2]) {
      if (at && (DEMO.off(at[0]) || DEMO.off(at[1]))) out.push(`board or canvas off the pixel grid: ${name(e)}`)
      continue
    }
    if (![27, 54, 81].includes(parseFloat(cs.fontSize))) out.push(`font size ${cs.fontSize}: ${name(e)}`)
    if (cs.fontWeight !== '400' || cs.fontStyle !== 'normal') out.push(`bold or italic: ${name(e)}`)
    if (DEMO.off(at[0])) out.push(`text off the pixel grid: ${name(e)}`)
    if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'visible') out.push(`text cut off: ${name(e)}`)
  }
  const hue = [...root.querySelectorAll('*')].find(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.includes(d.hue)))
  if (hue) {
    const [x, y] = rect(hue)
    if (x > W * 0.33 || y > H * 0.25) out.push(`hue amount is not at the top left: ${Math.round(x)},${Math.round(y)}`)
  }
  const board = root.querySelector('[data-board]')
  if (board) {
    const [, , w, h] = rect(board)
    if (w * h < W * H * 0.35) out.push(`board area is only ${Math.round(w * h / (W * H) * 100)}% of the screen`)
  }
  return [...new Set(out)]
}
