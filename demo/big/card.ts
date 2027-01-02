import { looks } from '../../data/colors'
import type { Color } from '../../core/rules/worth'
import { socket, tinted } from '../../ui/board/socket'
import type { Eye } from './eye'
import { draw, sum } from './shader'
import { PARTS, WAVES, type spread } from './spread'
import { SIDE } from './wall'

const TILE = 1000, PART = 8, N = TILE / PART, TILES = (SIDE / TILE) ** 2, WELL = 6, NAMES = ['uPic', 'uColors', 'uPoke', 'uNoise', 'uStamp']
const VERTEX = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`

export function card(pic: Uint8Array, colors: Color[], life: ReturnType<typeof spread>, told: (hue: number) => void) {
  const el = document.createElement('canvas'), gl = el.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' })!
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
  const texture = (unit: number, inside: number, w: number, h: number, format: number, type: number, data: ArrayBufferView | null, filter: number = gl.NEAREST) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter)
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, w, h, 0, format, type, data)
  }
  const pokes = new Uint32Array(65536 * 2), table = new Uint8Array(1024), show = make(draw), add = make(sum), counted = new Uint32Array(N * N * 4)
  colors.forEach((c, i) => table.set(c, i * 4))
  texture(0, gl.R8UI, SIDE, SIDE, gl.RED_INTEGER, gl.UNSIGNED_BYTE, pic)
  texture(1, gl.RGBA8UI, 256, 1, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, table)
  texture(2, gl.RG32UI, 256, 256, gl.RG_INTEGER, gl.UNSIGNED_INT, pokes)
  texture(3, gl.R8, 256, 256, gl.RED, gl.UNSIGNED_BYTE, life.noise, gl.LINEAR)
  texture(4, gl.RGBA, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, null)
  texture(5, gl.R32UI, N, N, gl.RED_INTEGER, gl.UNSIGNED_INT, null)
  const target = gl.createFramebuffer(), buffer = gl.createBuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0)
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer)
  gl.bufferData(gl.PIXEL_PACK_BUFFER, counted.byteLength, gl.STREAM_READ)
  gl.useProgram(show.pr)
  gl.uniform3fv(show.at('uInk'), tinted(looks.ink.tint))
  const waves = new Float32Array(WAVES * 3), parts = new Float32Array(PARTS * 3), paces = new Float32Array(PARTS * 2)
  const load = ({ pr, at }: typeof show, now: number) => {
    gl.useProgram(pr)
    life.waves().forEach((w, i) => waves.set(w, i * 3))
    life.parts().forEach((p, i) => (parts.set([p.at, p.laps, p.hue], i * 3), paces.set([p.rate, p.gain], i * 2)))
    gl.uniform3fv(at('uWave'), waves)
    gl.uniform3fv(at('uPart'), parts)
    gl.uniform2fv(at('uPace'), paces)
    gl.uniform1i(at('uWaves'), life.waves().length)
    gl.uniform1i(at('uParts'), life.parts().length)
    gl.uniform1f(at('uNow'), now)
    gl.uniform1f(at('uLaps'), life.clock(now))
  }
  let tile = 0, all = 0, frozen = 0, wait: WebGLSync | null = null, well = 0, shrunk = 1
  const again = () => {
    tile = all = 0
    if (wait) gl.deleteSync(wait)
    wait = null
  }
  return {
    el,
    again,
    wipe() {
      again()
      pokes.fill(0)
      gl.activeTexture(gl.TEXTURE2)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 256, gl.RG_INTEGER, gl.UNSIGNED_INT, pokes)
    },
    poked: (i: number) => pokes[(i & 65535) * 2] === i + 1 ? pokes[(i & 65535) * 2 + 1] : 0,
    poke(i: number, hue: number) {
      const k = (i & 65535) * 2
      if (pokes[k] && pokes[k] !== i + 1) return false
      pokes[k] = i + 1
      pokes[k + 1] += hue
      gl.activeTexture(gl.TEXTURE2)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, i & 255, i >> 8 & 255, 1, 1, gl.RG_INTEGER, gl.UNSIGNED_INT, pokes, k)
      return true
    },
    count(now: number, work: number) {
      if (wait) {
        const state = gl.clientWaitSync(wait, 0, 0)
        if (state === gl.TIMEOUT_EXPIRED) return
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
      for (let k = 0; k < work; k++) gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.readPixels(0, 0, N, N, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0)
      wait = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
    },
    draw(now: number, { box, view }: Eye, held: number, grey: number, samples: number, shrink: number, work: number) {
      const big = box.cell >= WELL, by = big ? 1 : shrink, w = Math.ceil(view.w / by), h = Math.ceil(view.h / by)
      if (el.width !== w || el.height !== h || shrunk !== by) {
        Object.assign(el, { width: w, height: h })
        Object.assign(el.style, { width: w * by + 'px', height: h * by + 'px' })
        shrunk = by
      }
      if (big && box.cell !== well) {
        well = box.cell
        gl.activeTexture(gl.TEXTURE4)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, well * 2, well, 0, gl.RGBA, gl.UNSIGNED_BYTE, socket(well).data)
      }
      load(show, now)
      const { at } = show, even = box.cell >= 1 && box.cell % 1 === 0
      gl.uniform2f(at('uOrigin'), box.x / by, box.y / by)
      gl.uniform1f(at('uCell'), box.cell / by)
      gl.uniform1f(at('uH'), h)
      gl.uniform1f(at('uHeld'), held)
      gl.uniform1f(at('uGrey'), grey)
      gl.uniform1i(at('uSamples'), even && by === 1 ? 1 : samples)
      gl.uniform1i(at('uWell'), big ? box.cell : 0)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, w, h)
      for (let k = 0; k < work; k++) gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
