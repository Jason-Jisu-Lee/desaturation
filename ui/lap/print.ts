import { program, rgb } from '../gl/program'
import { H, PAD, SIZES, W, stamps, widthOf, type Text } from './stamps'

const SIZE = 9, VERTEX = `#version 300 es
layout(location = 0) in vec4 aTo;
layout(location = 1) in vec3 aHow;
layout(location = 2) in vec2 aText;
uniform vec2 uView;
out vec2 vSpot;
flat out vec4 vHow;
flat out ivec2 vText;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1), p = (aTo.xy + corner * aTo.zw) / uView * 2. - 1.;
  gl_Position = vec4(p.x, -p.y, 0, 1);
  vSpot = corner * aTo.zw;
  vHow = vec4(aHow, aTo.z);
  vText = ivec2(aText);
}`

const fragment = (n: number) => `#version 300 es
precision highp float;
uniform sampler2D uSheet;
uniform float uWide[${n}], uSize[${SIZES.length}];
uniform vec3 uTint[5];
in vec2 vSpot;
flat in vec4 vHow;
flat in ivec2 vText;
out vec4 color;
int char(int k) { return (vText[k >> 2] >> (k & 3) * 5 & 31) - 1; }
void main() {
  int row = int(vHow.y), x = int(vSpot.x), y = int(vSpot.y);
  float size = uSize[row], all = 0., pen = 0., edge = 0., ink = 0.;
  for (int k = 0; k < 8 && char(k) >= 0; k++) all += uWide[char(k)] * size;
  for (int k = 0; k < 8 && char(k) >= 0; k++) {
    float wide = uWide[char(k)] * size;
    int at = x - int(floor((vHow.w - all) * .5 + pen + .5)) + ${PAD};
    if (at >= 0 && at < ${W}) {
      vec2 part = texelFetch(uSheet, ivec2(char(k) * ${W} + at, row * ${H} + y), 0).rg;
      edge = max(edge, part.r);
      ink = max(ink, part.g);
    }
    pen += wide;
  }
  color = vec4(uTint[int(vHow.z)] * ink + uTint[4] * edge * (1. - ink), ink + edge * (1. - ink)) * vHow.x;
}`

export function print(tints: string[]) {
  const sheet = stamps(), el = document.createElement('canvas'), { gl, at, drop } = program(el, fragment(sheet.wide.length), {}, VERTEX)
  let list = new Float32Array(SIZE * 256), n = 0
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  for (const [i, [many, from]] of [[4, 0], [3, 16], [2, 28]].entries()) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, many, gl.FLOAT, false, SIZE * 4, from)
    gl.vertexAttribDivisor(i, 1)
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet.el)
  gl.uniform1fv(at('uWide'), sheet.wide)
  gl.uniform1fv(at('uSize'), SIZES)
  gl.uniform3fv(at('uTint'), tints.flatMap(rgb))
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  return {
    drop,
    read: sheet.read,
    add(text: Text, size: number, tint: number, x: number, y: number, fade: number) {
      if ((n + 1) * SIZE > list.length) {
        const more = new Float32Array(list.length * 2)
        more.set(list)
        list = more
      }
      const w = widthOf(text, size), h = 2 * Math.ceil(size * 13)
      list.set([Math.round(x - w / 2), Math.round(y - h / 2), w, h, fade, SIZES.indexOf(size), tint, ...text.codes], n++ * SIZE)
    },
    flush(g: CanvasRenderingContext2D) {
      if (!n) return
      const { width, height } = g.canvas
      if (el.width !== width || el.height !== height) Object.assign(el, { width, height })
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
