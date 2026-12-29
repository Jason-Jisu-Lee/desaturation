import { ready } from '../../core/rules/run'
import type { Stage } from '../../core/rules/stage'
import type { board } from '../board/board'

const SLIP = 6, LINE = 33

export function input(field: HTMLElement, stage: Stage, tiles: ReturnType<typeof board>, scale: () => number, busy: () => boolean, act: (i: number) => void) {
  const spot = (e: MouseEvent): [number, number] => {
    const r = field.getBoundingClientRect()
    return [(e.clientX - r.x) / scale(), (e.clientY - r.y) / scale()]
  }
  const on = {
    over: -1,
    hover: -1,
    aim() {
      const i = on.over = mouse && !moved && !busy() ? tiles.hit(...mouse) : -1, cursor = moved ? 'grabbing' : ''
      on.hover = i >= 0 && ready(stage, i) ? i : -1
      const now = on.hover < 0 ? cursor : 'pointer'
      if (field.style.cursor !== now) field.style.cursor = now
    },
  }
  let mouse: [number, number] | null = null, from: [number, number] | null = null, moved = false
  const click = () => {
    if (stage.worth[on.over]) act(on.over)
  }
  field.oncontextmenu = e => e.preventDefault()
  field.onpointermove = e => {
    mouse = spot(e)
    if (from && !moved && Math.hypot(mouse[0] - from[0], mouse[1] - from[1]) > SLIP) {
      moved = true
      tiles.eye.hold(...from)
    }
    if (moved) tiles.eye.drag(...mouse)
    on.aim()
  }
  field.onpointerdown = e => {
    if (e.button || busy()) return
    mouse = spot(e)
    on.aim()
    if (!tiles.eye.zoomed()) return click()
    from = mouse
    field.setPointerCapture(e.pointerId)
  }
  field.onpointerup = () => {
    if (from && !moved) click()
    from = null
    moved = false
    on.aim()
  }
  field.onpointercancel = field.onpointerleave = () => {
    mouse = from = null
    moved = false
    on.aim()
  }
  field.onwheel = e => {
    e.preventDefault()
    if (!busy()) tiles.eye.wheel(...spot(e), e.deltaY * (e.deltaMode ? LINE : 1))
  }
  return on
}
