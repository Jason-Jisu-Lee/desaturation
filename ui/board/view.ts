export type Box = { x: number, y: number, w: number, h: number, cell: number }

const MAX = 256, EASE = 0.07, PAD = 16, SPEED = 0.0022, CROWD = 36

const snap = (c: number) => {
  const s = c < 32 ? 1 : c < 64 ? 2 : c < 128 ? 4 : 8
  return Math.round(c / s) * s
}
const edge = (at: number, size: number, room: number) => size <= room ? Math.floor((room - size) / 2) : Math.min(PAD, Math.max(room - size - PAD, at))

export function view(cols: number, rows: number) {
  const box: Box = { x: 0, y: 0, w: 0, h: 0, cell: 1 }
  let W = 0, H = 0, fit = 1, want = 1, now = 1, x = 0, y = 0, u = 0, v = 0
  const lay = (cell: number) => {
    const w = cols * cell, h = rows * cell
    Object.assign(box, { x: edge(Math.round(x - u * cell), w, W), y: edge(Math.round(y - v * cell), h, H), w, h, cell })
  }
  const hold = (px: number, py: number) => {
    x = px
    y = py
    u = (x - box.x) / box.cell
    v = (y - box.y) / box.cell
  }
  return {
    box,
    hold,
    few: () => cols * rows * Math.min(1, W / box.w) * Math.min(1, H / box.h) <= CROWD,
    zoomed: () => box.w > W || box.h > H,
    size(w: number, h: number) {
      const tight = Math.floor(Math.min((w - 16) / cols, (h - 16) / rows))
      W = w
      H = h
      want = now = fit = Math.max(1, tight < 12 ? tight : Math.min(cols * rows > 1 ? 192 : MAX, Math.round(tight * 0.86)))
      lay(fit)
    },
    wheel(px: number, py: number, by: number) {
      hold(px, py)
      want = Math.min(MAX, Math.max(fit, want * Math.exp(-by * SPEED)))
    },
    drag(px: number, py: number) {
      x = px
      y = py
      lay(box.cell)
      hold(px, py)
    },
    step(dt: number) {
      if (now === want) return
      now *= (want / now) ** (1 - Math.exp(-dt / EASE))
      if (Math.abs(want / now - 1) < 0.01) now = want
      lay(now === fit ? fit : snap(now))
    },
  }
}
