const INK = '#08090d', W = 204, H = 80, WIDE = 1024, HIGH = 2048, ACROSS = Math.floor(WIDE / W), MANY = 60

export type Stamp = { x: number, y: number, w: number, h: number }

export type Sheet = ReturnType<typeof stamps>

export function stamps() {
  const el = document.createElement('canvas'), known = new Map<string, Stamp>()
  let added = true
  el.width = WIDE
  el.height = HIGH
  const g = el.getContext('2d')!
  return {
    el,
    fresh() {
      const was = added
      added = false
      return was
    },
    trim() {
      if (known.size < MANY) return
      known.clear()
      g.clearRect(0, 0, WIDE, HIGH)
    },
    get(text: string, tint: string, size: number): Stamp {
      const key = text + tint + size, old = known.get(key)
      if (old) return old
      const x = known.size % ACROSS * W, y = Math.floor(known.size / ACROSS) * H
      Object.assign(g, { font: `${size * 56 / 3}px 'Jersey 10', monospace`, textAlign: 'center', textBaseline: 'middle', lineJoin: 'miter', lineWidth: size * 4, strokeStyle: INK, fillStyle: tint })
      const w = Math.min(W, 2 * Math.ceil(g.measureText(text).width / 2 + size * 3)), h = 2 * Math.ceil(size * 13), stamp = { x, y, w, h }
      g.strokeText(text, x + w / 2, y + h / 2)
      g.fillText(text, x + w / 2, y + h / 2)
      known.set(key, stamp)
      added = true
      return stamp
    },
  }
}
