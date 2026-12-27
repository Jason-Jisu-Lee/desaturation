DEMO.cells = (key, bmp) => {
  const [cx, cy, r] = DEMO.spots[key], d = new Uint8Array(bmp.w * bmp.h * 4)
  for (let y = 0; y < bmp.h; y++) for (let x = 0; x < bmp.w; x++) {
    const m = Math.abs(x - cx) + Math.abs(y - cy), i = (y * bmp.w + x) * 4
    d[i] = m <= r ? 3 : m === r + 1 ? 1 : 0
    d[i + 1] = m * 35 & 255
  }
  return d
}
