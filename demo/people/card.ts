import type { Color } from '../../core/rules/worth'
import { PARTS as SPANS, WAVES, type spread } from '../big/spread'
import { SIDE } from '../big/wall'
import art from './people.png'
import { count, draw } from './shader'

const TILE = 1000, N = TILE / 8, TILES = (SIDE / TILE) ** 2, NAMES = ['uPic', 'uColors', 'uPoke', 'uNoise', 'uFaces']
const VERTEX = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`

export type Shot = { x: number, y: number, cell: number, w: number, h: number, mouse: [number, number], tap: [number, number, number], time: number, samples: number, shrink: number }

export async function card(pic: Uint8Array, colors: Color[], life: ReturnType<typeof spread>, told: (people: number) => void) {
  const el = document.createElement('canvas'), gl = el.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' })!, img = Object.assign(new Image(), { src: art })
  await img.decode()
  const make = (fragment: string) => {
    const pr = gl.createProgram(), spots = new Map<string, WebGLUniformLocation | null>()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      gl.attachShader(pr, s)
    }
    gl.linkProgram(pr)
    gl.useProgram(pr)
    const at = (name: string) => spots.get(name) ?? (spots.set(name, gl.getUniformLocation(pr, name)), spots.get(name)!)
    NAMES.forEach((name, i) => gl.uniform1i(at(name), i))
    gl.uniform1i(at('uSide'), SIDE)
    return { pr, at }
  }
  const unit = (n: number, filter: number = gl.NEAREST) => {
    gl.activeTexture(gl.TEXTURE0 + n)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter)
  }
  const show = make(draw), add = make(count), counted = new Uint32Array(N * N * 4), table = new Uint8Array(1024)
  colors.forEach((c, i) => table.set(c, i * 4))
  unit(0)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8UI, SIDE, SIDE, 0, gl.RED_INTEGER, gl.UNSIGNED_BYTE, pic)
  unit(1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8UI, 256, 1, 0, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, table)
  unit(2)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32UI, 1, 1, 0, gl.RG_INTEGER, gl.UNSIGNED_INT, new Uint32Array(2))
  unit(3, gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, life.noise)
  unit(4)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  unit(5)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32UI, N, N, 0, gl.RED_INTEGER, gl.UNSIGNED_INT, null)
  const target = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0)
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, gl.createBuffer())
  gl.bufferData(gl.PIXEL_PACK_BUFFER, counted.byteLength, gl.STREAM_READ)
  const waves = new Float32Array(WAVES * 3), parts = new Float32Array(SPANS * 3)
  const load = ({ pr, at }: typeof show, now: number) => {
    gl.useProgram(pr)
    life.waves().forEach((w, i) => waves.set(w, i * 3))
    gl.uniform3fv(at('uWave'), waves)
    gl.uniform3fv(at('uPart'), parts)
    gl.uniform1i(at('uWaves'), life.waves().length)
    gl.uniform1f(at('uNow'), now)
  }
  let tile = 0, all = 0, frozen = 0, wait: WebGLSync | null = null
  return {
    el,
    again() {
      tile = all = 0
      if (wait) gl.deleteSync(wait)
      wait = null
    },
    count(now: number) {
      if (wait) {
        if (gl.clientWaitSync(wait, 0, 0) === gl.TIMEOUT_EXPIRED) return
        gl.deleteSync(wait)
        wait = null
        gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, counted)
        for (let i = 0; i < counted.length; i += 4) all += counted[i]
        if (++tile === TILES) {
          told(all)
          tile = all = 0
        }
      }
      if (!tile) frozen = now
      load(add, frozen)
      gl.uniform2i(add.at('uFrom'), tile % (SIDE / TILE) * TILE, Math.floor(tile / (SIDE / TILE)) * TILE)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target)
      gl.viewport(0, 0, N, N)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.readPixels(0, 0, N, N, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0)
      wait = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
    },
    draw(now: number, s: Shot) {
      const w = Math.ceil(s.w / s.shrink), h = Math.ceil(s.h / s.shrink), { at } = show
      if (el.width !== w || el.height !== h) Object.assign(el, { width: w, height: h })
      Object.assign(el.style, { width: w * s.shrink + 'px', height: h * s.shrink + 'px' })
      load(show, now)
      gl.uniform2f(at('uOrigin'), s.x / s.shrink, s.y / s.shrink)
      gl.uniform2f(at('uMouse'), ...s.mouse)
      gl.uniform3f(at('uTap'), ...s.tap)
      gl.uniform1f(at('uCell'), s.cell / s.shrink)
      gl.uniform1f(at('uH'), h)
      gl.uniform1f(at('uTime'), s.time)
      gl.uniform1i(at('uSamples'), s.samples)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, w, h)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
