DEMO.where = el => {
  const box = document.getElementById('screen').getBoundingClientRect(), s = DEMO.scale
  const node = [...el.childNodes].find(n => n.nodeType === 3 && n.data.trim())
  let r
  if (node) {
    const range = document.createRange()
    range.selectNodeContents(node)
    r = range.getClientRects()[0]
  } else if (el.matches('[data-board], canvas')) r = el.getBoundingClientRect()
  return r ? [(r.x - box.x) / s, (r.y - box.y) / s, !node] : null
}
DEMO.off = v => {
  const f = ((v % 1) + 1) % 1
  return f < 0.02 || f > 0.98 ? 0 : f
}
DEMO.snap = () => {
  const root = DEMO.root
  if (!root) return
  const all = [...root.querySelectorAll('*')]
  for (const el of all) if (el.dataset.snapped) {
    el.style[el.dataset.snapped] = ''
    if (el.dataset.snapped === 'left') el.style.position = ''
    delete el.dataset.snapped
  }
  for (const el of all) {
    const at = DEMO.where(el)
    if (!at) continue
    const x = DEMO.off(at[0]), y = at[2] ? DEMO.off(at[1]) : 0
    if (!x && !y) continue
    if (getComputedStyle(el).position === 'static' && !y) {
      el.style.position = 'relative'
      el.style.left = -x + 'px'
      el.dataset.snapped = 'left'
    } else {
      el.style.translate = `${-x}px ${-y}px`
      el.dataset.snapped = 'translate'
    }
  }
}
