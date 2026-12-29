import { program } from '../gl/program'
import type { Sheet, Stamp } from './stamps'

const SIZE = 7, VERTEX = `#version 300 es
layout(location = 0) in vec4 aTo;
layout(location = 1) in vec3 aFrom;
uniform vec2 uView;
out vec2 vSpot;
out float vFade;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1), p = (aTo.xy + corner * aTo.zw) / uView * 2. - 1.;
  gl_Position = vec4(p.x, -p.y, 0, 1);
  vSpot = aFrom.xy + corner * aTo.zw;
  vFade = aFrom.z;
}`, FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uSheet;
in vec2 vSpot;
in float vFade;
out vec4 color;
void main() {
  color = texelFetch(uSheet, ivec2(vSpot), 0) * vFade;
}`

export function print(sheet: Sheet) {
  const el = document.createElement('canvas'), { gl, at, drop } = program(el, FRAGMENT, {}, VERTEX)
  let list = new Float32Array(SIZE * 256), n = 0
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  for (const [i, [many, from]] of [[4, 0], [3, 16]].entries()) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, many, gl.FLOAT, false, SIZE * 4, from)
    gl.vertexAttribDivisor(i, 1)
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  return {
    drop,
    add({ x, y, w, h }: Stamp, left: number, top: number, fade: number) {
      if ((n + 1) * SIZE > list.length) {
        const more = new Float32Array(list.length * 2)
        more.set(list)
        list = more
      }
      list.set([left, top, w, h, x, y, fade], n++ * SIZE)
    },
    flush(g: CanvasRenderingContext2D) {
      if (!n) return
      const { width, height } = g.canvas
      if (el.width !== width || el.height !== height) Object.assign(el, { width, height })
      if (sheet.fresh()) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet.el)
      gl.viewport(0, 0, width, height)
      gl.uniform2f(at('uView'), width, height)
      gl.bufferData(gl.ARRAY_BUFFER, list.subarray(0, n * SIZE), gl.STREAM_DRAW)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)
      g.drawImage(el, 0, 0)
      n = 0
    },
  }
}
