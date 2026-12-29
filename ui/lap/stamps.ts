const CHARS = '-0123456789.kMBTQe'

export const SIZES = [1, 1.5, 2, 3], W = 60, H = 80, PAD = 9

export type Text = { codes: [number, number], wide: number }

export const widthOf = ({ wide }: Text, size: number) => 2 * Math.ceil(size * (wide / 2 + 3))

export function stamps() {
  const el = Object.assign(document.createElement('canvas'), { width: CHARS.length * W, height: SIZES.length * H }), g = el.getContext('2d')!, wide: number[] = []
  g.fillRect(0, 0, el.width, el.height)
  Object.assign(g, { textBaseline: 'middle', globalCompositeOperation: 'lighter', strokeStyle: '#f00', fillStyle: '#0f0' })
  SIZES.forEach((size, row) => {
    Object.assign(g, { font: `${size * 56 / 3}px 'Jersey 10', monospace`, lineWidth: size * 4 })
    ;[...CHARS].forEach((c, i) => {
      const at = [c, i * W + PAD, row * H + Math.ceil(size * 13)] as const
      wide[i] = g.measureText(c).width / size
      g.strokeText(...at)
      g.fillText(...at)
    })
  })
  return {
    el,
    wide,
    read(text: string): Text {
      const spots = [...text].map(c => CHARS.indexOf(c)), pack = (from: number) => spots.slice(from, from + 4).reduce((sum, n, k) => sum + (n + 1) * 32 ** k, 0)
      return { codes: [pack(0), pack(4)], wide: spots.reduce((sum, n) => sum + wide[n], 0) }
    },
  }
}
