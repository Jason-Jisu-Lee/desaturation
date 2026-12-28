export function fit(el: HTMLElement) {
  const d = devicePixelRatio, W = Math.floor(innerWidth * d + 1e-3), H = Math.floor(innerHeight * d + 1e-3), whole = Math.max(1, Math.round(Math.min(W / 1920, H / 1080)))
  const k = W / whole < 1200 || H / whole < 600 ? Math.min(W / 1200, H / 600) : whole, w = Math.floor(W / k), h = Math.floor(H / k)
  el.style.width = w + 'px'
  el.style.height = h + 'px'
  el.style.transform = `scale(${k / d})`
  el.classList.toggle('low', H / k < 900)
  return { w, h, scale: k / d }
}
