{
  const screen = document.getElementById('screen')
  const show = e => {
    const row = e.target.closest?.('[data-up]'), tip = DEMO.root?.querySelector('.tip')
    if (!tip) return
    tip.hidden = !row
    if (!row) return
    const r = row.getBoundingClientRect(), s = DEMO.root.getBoundingClientRect()
    tip.textContent = DEMO.ups[row.dataset.up].tip
    tip.style.top = Math.round((r.y + r.height / 2 - s.y) / DEMO.scale / 4) * 4 + 'px'
  }
  for (const type of ['mouseover', 'focusin']) screen.addEventListener(type, show)
  for (const type of ['mouseleave', 'focusout']) screen.addEventListener(type, () => show({ target: screen }))
}
