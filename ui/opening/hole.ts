import { BAYER } from './lights'

const BAND = 18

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
        if (k < BAYER[j % 4 * 4 + i % 4]) continue
        if (k < 1) data.set(rim.map(v => v * (1 - k) * 0.7), at)
        data[at + 3] = 255
      }
      g.putImageData(ink, 0, 0)
    },
  }
}
