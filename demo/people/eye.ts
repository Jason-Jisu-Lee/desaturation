import { SIDE } from '../big/wall'
import { UNIT } from './shader'

const EASE = 0.1, PAD = 16, SPEED = 0.0035, LINE = 33, SLIP = 6

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

type Flight = { from: number, to: number, x: number, y: number, x0: number, y0: number, x1: number, y1: number, at: number, long: number }

export function eye(field: HTMLElement, scale: () => number, click: (x: number, y: number) => void) {
  const view = { w: 0, h: 0 }, box = { x: 0, y: 0, cell: 1 }
  let rise: { x: number, y: number, at: number, from: number, x0: number, y0: number } | null = null, fit = 1, max = UNIT, want = 1, flight: Flight | null = null, mouse: [number, number] | null = null, from: [number, number] | null = null, moved = false, px = 0, py = 0, u = 0, v = 0
  const edge = (at: number, size: number, room: number) => size <= room ? (room - size) / 2 : Math.min(PAD, Math.max(room - size - PAD, at))
  const lay = (cell: number, x: number, y: number, free = false) => Object.assign(box, { cell, x: Math.round(free ? x : edge(x, SIDE * cell, view.w)), y: Math.round(free ? y : edge(y, SIDE * cell, view.h)) })
  const hold = (x: number, y: number) => {
    px = x
    py = y
    u = (x - box.x) / box.cell
    v = (y - box.y) / box.cell
  }
  const land = () => {
    if (flight || rise) want = box.cell
    flight = rise = null
  }
  const spot = (e: MouseEvent): [number, number] => {
    const r = field.getBoundingClientRect()
    return [(e.clientX - r.x) / scale(), (e.clientY - r.y) / scale()]
  }
  const grid = (x: number, y: number): [number, number] => [(x - box.x) / box.cell, (y - box.y) / box.cell]
  const inside = ([x, y]: [number, number]) => x >= 0 && y >= 0 && x < SIDE && y < SIDE
  const press = () => {
    const at = mouse && grid(...mouse)
    if (at && inside(at)) click(Math.floor(at[0]), Math.floor(at[1]))
  }
  field.oncontextmenu = e => e.preventDefault()
  field.onpointermove = e => {
    mouse = spot(e)
    if (from && !moved && Math.hypot(mouse[0] - from[0], mouse[1] - from[1]) > SLIP) {
      moved = true
      land()
      hold(...from)
    }
    if (moved) {
      lay(box.cell, mouse[0] - u * box.cell, mouse[1] - v * box.cell)
      hold(...mouse)
    }
    field.style.cursor = moved ? 'grabbing' : inside(grid(...mouse)) ? 'pointer' : ''
  }
  field.onpointerdown = e => {
    if (e.button) return
    from = mouse = spot(e)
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
    land()
    hold(...spot(e))
    want = Math.min(max, Math.max(fit, want * Math.exp(-e.deltaY * (e.deltaMode ? LINE : 1) * SPEED)))
  }
  const snap = (c: number) => c <= fit * 1.02 ? fit : c < UNIT * 0.8 ? c : Math.max(1, Math.round(c / UNIT)) * UNIT
  return {
    box,
    view,
    max: () => max,
    flying: () => !!flight || !!rise,
    gaze: (): [number, number] => mouse ? grid(...mouse) : grid(view.w / 2, view.h / 2),
    middle(): [number, number] | null {
      const at = grid(view.w / 2, view.h / 2)
      return inside(at) && box.cell > view.h * 0.55 ? [Math.floor(at[0]), Math.floor(at[1])] : null
    },
    size(w: number, h: number) {
      const at = grid(view.w / 2, view.h / 2), close = box.cell / max, far = box.cell <= fit * 1.02
      Object.assign(view, { w, h })
      fit = Math.min((w - PAD) / SIDE, (h - PAD) / SIDE)
      max = Math.max(1, Math.floor(h / UNIT)) * UNIT
      const cell = want = far || box.cell === 1 ? fit : snap(close * max)
      flight = rise = null
      lay(cell, w / 2 - at[0] * cell, h / 2 - at[1] * cell)
    },
    whole() {
      flight = rise = null
      lay(want = fit, 0, 0)
    },
    fly(x: number, y: number, goal: number, at: number, long: number) {
      const to = Math.max(fit, goal)
      flight = {
        from: box.cell, to, x, y, at, long, x0: box.x + x * box.cell, y0: box.y + y * box.cell,
        x1: to <= fit ? edge(0, SIDE * fit, view.w) + x * fit : view.w / 2, y1: to <= fit ? edge(0, SIDE * fit, view.h) + y * fit : view.h / 2,
      }
    },
    follow(x: number, y: number, at: number) {
      rise = { x, y, at, from: box.cell, x0: box.x + x * box.cell, y0: box.y + y * box.cell }
    },
    step(now: number, dt: number, edge_ = 0) {
      if (rise) {
        const r = rise, goal = Math.max(fit, Math.min(r.from, view.h * 0.3 / edge_)), pull = 1 - Math.exp(-dt * 3.4 * smooth(Math.min(1, (now - r.at) / 1.6)))
        let cell = box.cell * (goal / box.cell) ** pull
        if (cell < fit * 1.004) cell = fit
        const done = Math.log(cell / r.from) / Math.log(fit / r.from), slide = smooth(Math.max(0, done * 1.6 - 0.6))
        lay(cell, r.x0 + (edge(0, SIDE * fit, view.w) + r.x * fit - r.x0) * slide - r.x * cell, r.y0 + (edge(0, SIDE * fit, view.h) + r.y * fit - r.y0) * slide - r.y * cell, true)
        if (cell === fit) land()
        return
      }
      if (flight) {
        const f = flight, t = smooth(Math.min(1, Math.max(0, (now - f.at) / f.long))), cell = f.from * (f.to / f.from) ** t, slide = f.to > f.from ? smooth(Math.min(1, t * 1.5)) : smooth(Math.max(0, t * 1.5 - 0.5))
        lay(cell, f.x0 + (f.x1 - f.x0) * slide - f.x * cell, f.y0 + (f.y1 - f.y0) * slide - f.y * cell, true)
        if (t >= 1) land()
        return
      }
      const goal = snap(want)
      if (box.cell === goal) return
      let cell = box.cell * (goal / box.cell) ** (1 - Math.exp(-dt / EASE))
      if (Math.abs(goal / cell - 1) < 0.003) cell = goal
      lay(cell, px - u * cell, py - v * cell)
    },
  }
}
