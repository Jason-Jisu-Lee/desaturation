const BAND = 60

export function hole() {
  const el = document.createElement('canvas'), g = el.getContext('2d')!
  let ink = g.createImageData(1, 1)
  return {
    el,
    size(w: number, h: number) {
      el.width = w
      el.height = h
      ink = g.createImageData(w, h)
    },
    draw(x: number, y: number, r: number, rim: number[]) {
      const { width, height } = el, { data } = ink
      data.fill(0)
      for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
        const k = (Math.hypot(i + 0.5 - x, j + 0.5 - y) - r) / BAND + 1, at = (j * width + i) * 4
        if (k <= 0) continue
        const soft = k < 1 ? k * k * (3 - 2 * k) : 1
        for (let n = 0; n < 3; n++) data[at + n] = rim[n] * (1 - soft) * 0.5
        data[at + 3] = 255 * soft
      }
      g.putImageData(ink, 0, 0)
    },
  }
}
