DEMO.sizes = { 1080: [1920, 1080], 720: [1280, 720] }
DEMO.fit = () => {
  const view = document.getElementById('view'), el = document.getElementById('screen'), d = devicePixelRatio, r = view.getBoundingClientRect()
  const W = Math.floor(r.width * d + 1e-3), H = Math.floor(r.height * d + 1e-3), pick = DEMO.sizes[DEMO.state.screen]
  let w, h, k
  if (pick) {
    [w, h] = pick
    k = Math.floor(Math.min(W / w, H / h)) || Math.min(W / w, H / h)
  } else {
    k = Math.max(1, Math.round(Math.min(W / 1920, H / 1080))) * DEMO.state.size
    w = Math.floor(W / k)
    h = Math.floor(H / k)
    if (w < 1280 || h < 640) {
      k = Math.min(W / 1280, H / 640)
      w = Math.round(W / k)
      h = Math.round(H / k)
    }
  }
  const x = Math.ceil(r.left * d - 1e-3) + Math.floor((W - w * k) / 2), y = Math.ceil(r.top * d - 1e-3) + Math.floor((H - h * k) / 2)
  DEMO.scale = k / d
  DEMO.soft = k % 1 !== 0
  el.style.width = w + 'px'
  el.style.height = h + 'px'
  el.style.transform = `translate(${x / d - r.left}px, ${y / d - r.top}px) scale(${k / d})`
  const note = document.querySelector('#bar i')
  if (note) note.textContent = DEMO.soft ? 'This window is too small for that choice, so the screen is shrunk and slightly soft.' : ''
}
