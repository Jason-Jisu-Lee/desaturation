import { boards } from '../../core/boards/boards'
import { fromRgb, worthOf, type Color } from '../../core/rules/worth'

export const SIDE = 4000

const WIDE = 12, MIXED = 17, kind = (w: number, h: number) => boards.filter(b => b.w === w && b.h === h)

async function read({ src, w, h }: { src: string, w: number, h: number }, mark: (r: number, g: number, b: number) => number) {
  const img = Object.assign(new Image(), { src }), g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d')!
  await img.decode()
  g.drawImage(img, 0, 0)
  const { data } = g.getImageData(0, 0, w, h)
  return { w, h, marks: Uint8Array.from({ length: w * h }, (_, i) => mark(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])) }
}

export async function wall() {
  const colors: Color[] = [], seen = new Map<number, number>(), pic = new Uint8Array(SIDE * SIDE)
  const mark = (r: number, g: number, b: number) => {
    const key = r << 16 | g << 8 | b
    if (!seen.has(key)) seen.set(key, colors.push(fromRgb(r, g, b)) - 1)
    return seen.get(key)!
  }
  const [square, tall, small] = await Promise.all([kind(250, 250), kind(200, 250), kind(200, 200)].map(list => Promise.all(list.map(b => read(b, mark)))))
  for (let y = 0, row = 0; y < SIDE; row++) {
    const high = row % 2 === 0 && row < 16
    let x = 0, put = 0
    for (let i = 0; x < SIDE; i++) {
      const wide = (i * 5 + row * 3) % MIXED < WIDE, from = high ? wide ? square : tall : small, one = from[(high ? put : i + row) % from.length]
      if (high && wide) put++
      for (let j = 0; j < one.h; j++) pic.set(one.marks.subarray(j * one.w, (j + 1) * one.w), (y + j) * SIDE + x)
      x += one.w
    }
    y += high ? 250 : 200
  }
  const count = new Float64Array(256)
  for (const m of pic) count[m]++
  return { pic, colors, worth: colors.reduce((sum, c, i) => sum + worthOf(c) * count[i], 0) }
}
