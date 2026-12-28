import type { Look } from '../../data/colors'
import { GATHER, GROW, gathering, running, stats, type Stage } from '../../core/rules/stage'
import { program, rgb } from '../gl/program'
import { face, held, shown } from './face'
import { shader } from './shader'
import { socket, tinted, type Stamp } from './socket'

const SHUT = 0.25, SEEN = 3

export type Box = { x: number, y: number, w: number, h: number, cell: number }

export function board(stage: Stage, look: Look) {
  const el = document.createElement('canvas'), { gl, at, draw, drop } = program(el, shader), n = stage.w * stage.h, calm = matchMedia('(prefers-reduced-motion: reduce)')
  const pic = new Uint8Array(n * 8).fill(255), state = new Uint8Array(n * 4), white = new Float64Array(n), ran = new Float64Array(n).fill(-1), drawn = new Float64Array(n).fill(-1)
  let box: Box, stamp: Stamp, pace = -1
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
  gl.uniform3fv(at('uGold'), rgb(look.accent))
  gl.uniform2i(at('uSize'), stage.w, stage.h)
  return {
    el,
    drop,
    size(w: number, h: number) {
      const tight = Math.floor(Math.min((w - 16) / stage.w, (h - 16) / stage.h)), cell = Math.max(1, tight < 12 ? tight : Math.min(n > 1 ? 192 : 256, Math.round(tight * 0.86)))
      el.width = w
      el.height = h
      stamp = socket(cell)
      put(2, cell * 2, cell, stamp.data)
      box = { x: Math.floor((w - stage.w * cell) / 2), y: Math.floor((h - stage.h * cell) / 2), w: stage.w * cell, h: stage.h * cell, cell }
      for (const [name, v] of Object.entries({ uRing: stamp.ring, uBlock: stamp.block, uBlocks: stamp.blocks, uCap: stamp.cap, uEdge: stamp.edge, uFace: stamp.face, uCell: cell, uH: h })) gl.uniform1i(at(name), v)
      gl.uniform2i(at('uOrigin'), box.x, box.y)
      return box
    },
    hit(x: number, y: number) {
      const i = Math.floor((x - box.x) / box.cell), j = Math.floor((y - box.y) / box.cell)
      return i < 0 || j < 0 || i >= stage.w || j >= stage.h ? -1 : j * stage.w + i
    },
    whiten(i: number, now: number) {
      if (now > white[i] + 0.6) white[i] = now + 0.15
    },
    draw(now: number) {
      const { gain, rate, lap } = stats(stage), many = look.lap ? Math.ceil(1 / lap / SEEN) : 1, taken = gain * (1 - held(gain))
      for (let i = 0; i < n; i++) {
        const turn = calm.matches ? 0 : Math.floor(stage.laps[i] / many % 1 * 65536), warm = stage.warm[i], held = gathering(stage, i), runs = !held && running(stage, i)
        if (runs) ran[i] = now
        const kind = !stage.worth[i] ? 3 : held ? stage.laps[i] ? 5 : 4 : runs ? 1 : stage.started[i] ? 2 : 0
        const part = held ? warm / GATHER : runs ? (warm - GATHER) / GROW : Math.max(0, 1 - (now - ran[i]) / SHUT)
        if (stage.worth[i] !== drawn[i] || gain + rate !== pace) {
          const [h, s, l] = shown(stage, i)
          pic.set(face(stage, i), i * 4)
          pic.set([(h + taken * (Math.floor(stage.laps[i]) % many)) % 256, s * 2.55, l * 2.55], (n + i) * 4)
        }
        pic[(n + i) * 4 + 3] = Math.floor(stage.laps[i] / many)
        drawn[i] = stage.worth[i]
        state[i * 4] = kind
        state[i * 4 + 1] = turn >> 8
        state[i * 4 + 2] = turn
        state[i * 4 + 3] = runs && now < white[i] ? 255 : Math.min(1, part) * 200
      }
      pace = gain + rate
      put(0, stage.w, stage.h * 2, pic)
      put(1, stage.w, stage.h, state)
      gl.uniform1i(at('uLap'), look.lap)
      gl.uniform1f(at('uGain'), taken * many)
      gl.uniform1i(at('uBeam'), look.beam)
      draw()
    },
  }
}
