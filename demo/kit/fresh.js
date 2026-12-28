{
  let mine
  DEMO.fresh = stamp => {
    mine ??= stamp
    if (stamp !== mine) location.reload()
  }
  const look = () => {
    const s = document.head.appendChild(Object.assign(document.createElement('script'), { src: 'kit/stamp-now.js?' + Date.now() }))
    s.onload = s.onerror = () => s.remove()
  }
  look()
  setInterval(look, 3000)
  addEventListener('focus', look)
}
