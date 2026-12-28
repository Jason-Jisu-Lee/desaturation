import type { Stage } from '../../core/rules/stage'
import type { Look } from '../../data/colors'
import type { Box } from '../board/board'
import { face } from '../board/face'
import { socket, tinted } from '../board/socket'
import { program } from '../gl/program'
import { plan, type Plan } from './order'
import { BOARD, DECK, FLYING, LANDED, SHADOW, fragment, vertex } from './shader'

const WAIT = 0.35, OFF = 0.2, LAYERS = 16

export function place(stage: Stage, look: Look) {
  const el = Object.assign(document.createElement('canvas'), { className: 'place' }), { gl, at, drop } = program(el, fragment, {}, vertex), n = stage.w * stage.h, way = look.place, colors = new Uint8Array(n * 4)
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
  gl.uniform1i(at('uWay'), way)
  return {
    el,
    drop,
    size(w: number, h: number, to: Box, vw: number, vh: number) {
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
      float('uFar', Math.hypot(vw, vh) * 0.62)
      if (order) return
      order = plan(stage.w, stage.h, way, vw, vh, box.cell)
      const { spots, stride } = order
      for (let k = 0; k < n; k++) colors.set(face(stage, spots[k * stride + 1] * stage.w + spots[k * stride]), k * 4)
      attribute(0, spots, [[0, 3, 0], [1, 4, 12]], gl.FLOAT, stride * 4)
      attribute(2, colors, [[0, 3, 0]], gl.UNSIGNED_BYTE, 4)
    },
    draw(now: number) {
      if (began < 0) began = now + WAIT
      const t = Math.max(0, now - began), { end, zoom, left } = order!, k = zoom(t), cell = box.cell * k, near = Math.min(1, (k - 1) * 4), rest = left(t)
      const lip = edge + (Math.max(1, cell * 0.05) - edge) * near, face = wide + (cell - lip * 2 - wide) * near, deck = Math.max(face, 72 * Math.sqrt(rest))
      if (t > end + OFF) return true
      el.style.opacity = String(Math.min(1, 1 - (t - end) / OFF))
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      for (const [name, v] of Object.entries({ uNow: t, uCell: cell, uFace: face, uEdge: lip, uShift: lip + face / 2 - cell / 2, uSeam: cell >= 24 ? 1 : 0, uCast: cast + (Math.max(1, cell * 0.012) - cast) * near, uDeck: deck })) float(name, v)
      for (const pass of [BOARD, LANDED, SHADOW, FLYING]) {
        gl.uniform1i(at('uPass'), pass)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pass === BOARD ? 1 : n)
      }
      if (way !== 3 || n === 1 || rest <= 0) return false
      const top = Math.min(n - 1, Math.floor((1 - rest) * n)) * 4
      gl.uniform1i(at('uPass'), DECK)
      gl.uniform3f(at('uTop'), colors[top] / 255, colors[top + 1] / 255, colors[top + 2] / 255)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(n, Math.ceil(LAYERS * Math.sqrt(rest))))
      return false
    },
  }
}
