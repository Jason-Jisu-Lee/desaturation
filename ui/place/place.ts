import type { Stage } from '../../core/rules/stage'
import type { Look } from '../../data/colors'
import type { Box } from '../board/view'
import { face } from '../board/face'
import { socket, tinted } from '../board/socket'
import { program } from '../gl/program'
import { plan, type Plan } from './order'
import { BOARD, FLYING, LANDED, SHADOW, WELLS, fragment, vertex } from './shader'

const WAIT = 0.35, OFF = 0.2

export function place(stage: Stage, look: Look) {
  const el = Object.assign(document.createElement('canvas'), { className: 'place' }), { gl, at, drop } = program(el, fragment, {}, vertex), n = stage.w * stage.h, colors = new Uint8Array(n * 4)
  let box: Box, order: Plan | null = null, began = -1, edge = 0, wide = 0, cast = 0
  const float = (name: string, v: number) => gl.uniform1f(at(name), v)
  const attribute = (i: number, data: BufferSource, layout: [number, number, number][], type: number, bytes: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    for (const [spot, size, from] of layout) {
      gl.enableVertexAttribArray(i + spot)
      gl.vertexAttribPointer(i + spot, size, type, type !== gl.FLOAT, bytes, from)
      gl.vertexAttribDivisor(i + spot, 1)
    }
  }
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.uniform3fv(at('uInk'), tinted(look.tint))
  gl.uniform2f(at('uSize'), stage.w, stage.h)
  gl.uniform1i(at('uGrid'), look.grid)
  return {
    el,
    drop,
    size(w: number, h: number, to: Box) {
      const stamp = socket(to.cell)
      box = to
      edge = stamp.edge
      wide = stamp.face
      cast = stamp.cast
      el.width = w
      el.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(at('uRes'), w, h)
      gl.uniform2f(at('uMid'), box.x + box.w / 2, box.y + box.h / 2)
      if (order) return
      order = plan(stage.w, stage.h, box.cell, look.grid > 0)
      const { spots, stride } = order
      for (let k = 0; k < n; k++) colors.set(face(stage, spots[k * stride + 1] * stage.w + spots[k * stride]), k * 4)
      attribute(0, spots, [[0, 2, 0], [1, 4, 8]], gl.FLOAT, stride * 4)
      attribute(2, colors, [[0, 3, 0]], gl.UNSIGNED_BYTE, 4)
    },
    over: (now: number) => began >= 0 && now - began > order!.end - 0.1,
    draw(now: number) {
      if (began < 0) began = now + WAIT
      const t = Math.max(0, now - began), { end, zoom } = order!, k = zoom(t), cell = box.cell * k, near = Math.min(1, (k - 1) * 4)
      const lip = edge + (Math.max(1, cell * 0.05) - edge) * near, face = wide + (cell - lip * 2 - wide) * near
      if (t > end + OFF) return true
      el.style.opacity = String(Math.min(1, 1 - (t - end) / OFF))
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      for (const [name, v] of Object.entries({ uNow: t, uCell: cell, uFace: face, uEdge: lip, uShift: lip + face / 2 - cell / 2, uSeam: cell >= 24 ? 1 : 0, uCast: cast + (Math.max(1, cell * 0.012) - cast) * near })) float(name, v)
      for (const pass of [...[[BOARD], [WELLS], [WELLS], [WELLS], [BOARD, WELLS]][look.grid], LANDED, SHADOW, FLYING]) {
        gl.uniform1i(at('uPass'), pass)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pass === BOARD ? 1 : n)
      }
      return false
    },
  }
}
