import type { Look } from '../../data/colors'
import { program, rgb } from '../gl/program'
import { flow } from './flow'

const ART = 4, STEPS = 20

export function back(look: Look) {
  const el = Object.assign(document.createElement('canvas'), { className: 'back' }), { gl, at, draw, drop } = program(el, flow, { alpha: false }), calm = matchMedia('(prefers-reduced-motion: reduce)')
  let last = -1
  gl.uniform3fv(at('uRamp'), look.ramp.flatMap(rgb))
  return {
    el,
    drop,
    size(w: number, h: number, board: number[]) {
      el.width = Math.ceil(w / ART)
      el.height = Math.ceil(h / ART)
      el.style.width = el.width * ART + 'px'
      el.style.height = el.height * ART + 'px'
      gl.uniform2f(at('uRes'), el.width, el.height)
      gl.uniform4fv(at('uBoard'), board.map(n => n / ART))
      last = -1
    },
    draw(now: number) {
      const step = Math.floor((calm.matches ? 20 : now % 3600 + 20) * STEPS)
      if (step === last) return
      last = step
      gl.uniform1f(at('uTime'), step / STEPS)
      draw()
    },
  }
}
