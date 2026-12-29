import type { Look } from '../../data/colors'
import { gathering } from '../../core/rules/run'
import { GATHER, stats, type Stage } from '../../core/rules/stage'
import { program } from '../gl/program'
import { face } from './face'
import { shader } from './shader'
import { sign } from './sign'
import { socket, tinted, type Stamp } from './socket'
import { view } from './view'

const SHUT = 0.25, FADE = 0.2, BLUR = 0.12, SHIFT = 0.34

export function board(stage: Stage, look: Look) {
  const el = document.createElement('canvas'), { gl, at, draw, drop } = program(el, shader), n = stage.w * stage.h, calm = matchMedia('(prefers-reduced-motion: reduce)')
  const pic = new Uint8Array(n * 4).fill(255), state = new Uint8Array(n * 4), ran = new Float64Array(n).fill(-1), drawn = new Float64Array(n).fill(-1), born = new Float64Array(n), tick = new Float64Array(n), moved = new Float64Array(n)
  const eye = view(stage.w, stage.h), { box } = eye, stamps = new Map<number, Stamp>()
  let cell = 0, pace = -1, was = 0, beam = -1
  const put = (i: number, w: number, h: number, data: Uint8Array) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)
  }
  for (const [i, name] of ['uPic', 'uState', 'uStamp'].entries()) {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    gl.uniform1i(at(name), i)
  }
  gl.uniform3fv(at('uInk'), tinted(look.tint))
  gl.uniform2i(at('uSize'), stage.w, stage.h)
  const cut = () => {
    if (!stamps.has(box.cell)) stamps.set(box.cell, socket(box.cell))
    const stamp = stamps.get(cell = box.cell)!
    put(2, cell * 2, cell, stamp.data)
    for (const [name, v] of Object.entries({ uRing: stamp.ring, uBlock: stamp.block, uBlocks: stamp.blocks, uCap: stamp.cap, uCell: cell, uEdge: stamp.edge, uFace: stamp.face })) gl.uniform1i(at(name), v)
  }
  return {
    el,
    drop,
    eye,
    size(w: number, h: number) {
      el.width = w
      el.height = h
      gl.uniform1i(at('uH'), h)
      eye.size(w, h)
    },
    hit(x: number, y: number) {
      const i = Math.floor((x - box.x) / box.cell), j = Math.floor((y - box.y) / box.cell)
      return i < 0 || j < 0 || i >= stage.w || j >= stage.h ? -1 : j * stage.w + i
    },
    draw(now: number) {
      const power = stats(stage), changed = power.gain + power.rate !== pace, still = calm.matches
      const dt = Math.min(0.1, now - was), few = +eye.few()
      eye.step(dt)
      beam = beam < 0 ? few : Math.min(1, Math.max(0, beam + (few * 2 - 1) * dt / FADE))
      was = now
      if (box.cell !== cell) cut()
      const { ring, block, blocks } = stamps.get(cell)!, long = Math.min(1, Math.max(block * blocks / ring, BLUR / power.lap))
      for (let i = 0; i < n; i++) {
        const turn = still ? 0 : Math.floor(stage.laps[i] % 1 * 65536), warm = stage.warm[i], beamed = power.beam, held = beamed && gathering(stage, i), runs = beamed && !held && stage.on[i]
        if (runs && (state[i * 4] & 7) !== 1) born[i] = stage.laps[i]
        if (runs) ran[i] = now
        const kind = !stage.worth[i] ? 3 : held ? stage.laps[i] ? 5 : 4 : runs ? 1 : now - ran[i] < SHUT ? 2 : 0
        const part = held ? warm / GATHER : runs ? Math.max(stage.from[i] < 0 ? 0 : block / ring, stage.laps[i] - born[i]) / long : Math.max(0, 1 - (now - ran[i]) / SHUT)
        if (stage.worth[i] !== drawn[i] || changed) {
          pic.set(face(stage, i, power), i * 4)
          drawn[i] = stage.worth[i]
        }
        let seed = state[i * 4] >> 4
        if (now - moved[i] > SHIFT && (stage.ticks[i] < tick[i] || power.lap < SHIFT)) {
          seed = seed + 1 & 15
          moved[i] = now
        }
        tick[i] = stage.ticks[i]
        state[i * 4] = kind | (power.auto && stage.started[i] ? 8 : 0) | seed << 4
        state[i * 4 + 1] = turn >> 8
        state[i * 4 + 2] = turn
        state[i * 4 + 3] = Math.min(1, part) * 200
      }
      pace = power.gain + power.rate
      put(0, stage.w, stage.h, pic)
      put(1, stage.w, stage.h, state)
      gl.uniform2i(at('uOrigin'), box.x, box.y)
      gl.uniform1f(at('uBeam'), beam)
      gl.uniform1i(at('uSign'), sign.kind)
      gl.uniform1f(at('uTail'), long)
      draw()
    },
  }
}
