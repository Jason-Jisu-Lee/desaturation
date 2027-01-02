import type { Box } from '../../ui/board/view'
import { SIDE } from './wall'

const MAX = 256, EASE = 0.09, PAD = 16, SPEED = 0.0035, LINE = 33, SLIP = 6, CROWD = 36, WELL = 6

const snap = (c: number) => {
  const s = c < 32 ? 1 : c < 64 ? 2 : c < 128 ? 4 : 8
  return Math.round(c / s) * s
}
const edge = (at: number, size: number, room: number) => Math.round(size <= room ? (room - size) / 2 : Math.min(PAD, Math.max(room - size - PAD, at)))

export type Eye = ReturnType<typeof eye>

export function eye(field: HTMLElement, scale: () => number, click: (x: number, y: number) => void) {
  const box: Box = { x: 0, y: 0, w: 0, h: 0, cell: 1 }, view = { w: 0, h: 0 }
  let fit = 1, want = 1, now = 1, x = 0, y = 0, u = 0, v = 0, mouse: [number, number] | null = null, from: [number, number] | null = null, moved = false, stirred = true
  const lay = (cell: number) => {
    const size = SIDE * cell
    Object.assign(box, { x: edge(x - u * cell, size, view.w), y: edge(y - v * cell, size, view.h), w: size, h: size, cell })
    stirred = true
  }
  const hold = (px: number, py: number) => {
    x = px
    y = py
    u = (x - box.x) / box.cell
    v = (y - box.y) / box.cell
  }
  const spot = (e: MouseEvent): [number, number] => {
    const r = field.getBoundingClientRect()
    return [(e.clientX - r.x) / scale(), (e.clientY - r.y) / scale()]
  }
  const over = (): [number, number] | null => {
    if (!mouse || moved) return null
    const i = Math.floor((mouse[0] - box.x) / box.cell), j = Math.floor((mouse[1] - box.y) / box.cell)
    return i < 0 || j < 0 || i >= SIDE || j >= SIDE ? null : [i, j]
  }
  const press = () => {
    const at = over()
    if (at) click(...at)
  }
  field.oncontextmenu = e => e.preventDefault()
  field.onpointermove = e => {
    mouse = spot(e)
    if (from && !moved && Math.hypot(mouse[0] - from[0], mouse[1] - from[1]) > SLIP) {
      moved = true
      hold(...from)
    }
    if (moved) {
      x = mouse[0]
      y = mouse[1]
      lay(box.cell)
      hold(x, y)
    }
    field.style.cursor = moved ? 'grabbing' : over() ? 'pointer' : ''
  }
  field.onpointerdown = e => {
    if (e.button) return
    mouse = spot(e)
    if (box.w <= view.w && box.h <= view.h) return press()
    from = mouse
    field.setPointerCapture(e.pointerId)
  }
  field.onpointerup = () => {
    const tap = from && !moved
    from = null
    moved = false
    if (tap) press()
  }
  field.onpointercancel = field.onpointerleave = () => {
    mouse = from = null
    moved = false
  }
  field.onwheel = e => {
    e.preventDefault()
    hold(...spot(e))
    want = Math.min(MAX, Math.max(fit, want * Math.exp(-e.deltaY * (e.deltaMode ? LINE : 1) * SPEED)))
  }
  return {
    box,
    view,
    over,
    few: () => box.cell >= WELL && view.w * view.h / box.cell ** 2 <= CROWD * 1.5,
    stirred() {
      const was = stirred
      stirred = false
      return was
    },
    size(w: number, h: number) {
      const whole = now === fit
      Object.assign(view, { w, h })
      fit = Math.min((w - PAD) / SIDE, (h - PAD) / SIDE)
      if (whole) want = now = fit
      lay(now)
    },
    step(dt: number) {
      const goal = want <= fit * 1.02 ? fit : want < 1 ? want : snap(want)
      if (now === goal) return
      now *= (goal / now) ** (1 - Math.exp(-dt / EASE))
      if (Math.abs(goal / now - 1) < 0.004) now = goal
      lay(now >= WELL ? snap(now) : now)
    },
  }
}
