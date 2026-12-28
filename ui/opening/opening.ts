import '../stage/stage.css'
import './opening.css'
import { firstStage, press, type Stage } from '../../core/rules/stage'
import { colorOf, toRgb } from '../../core/rules/worth'
import type { Look } from '../../data/colors'
import { fit } from '../frame/fit'
import { laps } from '../lap/laps'
import { SIDE, TOP } from '../stage/room'
import { total } from '../stage/total'
import { lights, type Light } from './lights'
import { ring } from './ring'

const SPREAD = [[0, -16], [15, 9], [-15, 9]], ROUND = 22, DOT = 3, CELL = 256, FACE = 232, CLICKS = 8, SHOWN = 0.6
const WAIT = 0.9, FLY = 0.9, SWEEP = 1.4, SPIN = 2.2, DIM = 0.5, LEAVE = 0.7

const part = (now: number, from: number, long: number) => Math.min(1, Math.max(0, (now - from) / long)), ease = (k: number) => k * k * (3 - 2 * k), held = (k: number) => Math.ceil(k * 10) / 10

export function opening(look: Look, done: (stage: Stage) => void) {
  const el = document.createElement('main'), canvas = document.createElement('canvas'), g = canvas.getContext('2d')!, stage = firstStage(), first = stage.first[0]
  const orbs = lights(), wheel = ring(), air = laps(look, stage, () => true), hue = total(), clock = () => performance.now() / 1000, lit = [Infinity, Infinity, Infinity]
  let c = 8, w = 0, h = 0, scale = 1, raf = 0, mouse = [-1e4, -1e4], outer = 296, clicks = 0, last = -Infinity, left = Infinity, over = false
  el.className = 'stage opening'
  hue.el.hidden = true
  el.append(canvas, hue.el, air.el)
  document.body.append(el)

  const dark = () => [0, 1, 2].filter(i => lit[i] === Infinity && (!i || lit[0] < Infinity))
  const flown = () => Math.max(...lit) + WAIT, swept = () => flown() + FLY, spun = () => swept() + SWEEP + 0.2, ready = () => spun() + SPIN + 0.3 + DIM
  const place = (i: number, now: number) => {
    const apart = ease(part(now, lit[0] + 0.3, 0.5)), out = ease(part(now, flown(), FLY)), a = i * Math.PI * 2 / 3, r = (outer - 20) / c
    return [Math.sin(a) * r, -Math.cos(a) * r].map((v, k) => SPREAD[i][k] * apart * (1 - out) + v * out)
  }
  const nearest = (now: number) => {
    const far = (i: number) => Math.hypot(...place(i, now).map((v, k) => v * c + [w, h][k] / 2 - mouse[k]))
    return dark().sort((a, b) => far(a) - far(b))[0] ?? -1
  }
  const box = (now: number) => {
    const k = ease(part(now, left, LEAVE)), to = [Math.floor((w - SIDE - CELL) / 2), TOP + Math.floor((h - TOP - CELL) / 2)], [x, y] = [w, h].map((v, i) => Math.floor((v - CELL) / 2 + (to[i] - Math.floor((v - CELL) / 2)) * k))
    return { x, y, w: CELL, h: CELL, cell: CELL }
  }
  const aimed = () => Math.max(Math.abs(mouse[0] - w / 2), Math.abs(mouse[1] - h / 2)) < FACE / 2, drains = (now: number) => now > ready() && clicks < CLICKS
  const click = () => {
    const now = clock(), i = nearest(now)
    if (i >= 0) return void (lit[i] = now)
    if (!drains(now) || !aimed()) return
    air.blink(0, now)
    air.add(0, press(stage, 0), now, box(now))
    clicks++
    last = now
  }
  const size = () => {
    ({ w, h, scale } = fit(el))
    canvas.width = w
    canvas.height = h
    c = h >= 900 ? 8 : 6
    outer = h >= 900 ? 296 : 228
    orbs.size(Math.ceil(w / c / 2) * 2, Math.ceil(h / c / 2) * 2)
    wheel.size(outer, h >= 900 ? 40 : 32, c / 2)
    air.size(w, h, [0, 0, w, h])
  }
  const frame = () => {
    const now = clock(), out = ease(part(now, flown(), FLY)), spread = part(now, swept(), SWEEP), spin = 1 - (1 - part(now, spun(), SPIN)) ** 3, tone = held(part(spin, 0.6, 0.4)), dim = held(part(now, spun() + SPIN + 0.3, DIM)), gone = held(part(now, left, LEAVE * 0.6))
    const pulse = 0.3 + Math.round((Math.sin(now * 4) + 1) * 2) / 4 * 0.25, near = nearest(now), cols = orbs.el.width, rows = orbs.el.height, own = colorOf(stage.worth[0])[0], at = clicks ? own : (spin * (256 + first[0])) % 256, b = box(now)
    const paint = () => `rgb(${(spin ? toRgb([Math.floor(at), 100 + (first[1] - 100) * tone, 50 + (first[2] - 50) * tone]) : [255, 255, 255]).join()})`
    g.clearRect(0, 0, w, h)
    g.imageSmoothingEnabled = false
    if (spread > 0 && gone < 1) {
      wheel.draw({ spread, tone, at: spin ? at : -999, left: at, dim, hot: now - last < 0.12 ? own + 1 : -1, first })
      const r = Math.round(outer * (1 - gone * 0.4))
      g.globalAlpha = 1 - gone
      g.drawImage(wheel.el, b.x + CELL / 2 - r, b.y + CELL / 2 - r, r * 2, r * 2)
      if (spin) {
        const a = (Math.floor(at) + 0.5) / 128 * Math.PI, dot = c / 2
        g.fillStyle = paint()
        for (let d = FACE / 2; d < r * 0.86; d += dot) g.fillRect(Math.round((b.x + CELL / 2 + Math.sin(a) * d) / dot) * dot - dot, Math.round((b.y + CELL / 2 - Math.cos(a) * d) / dot) * dot - dot, dot * 2, dot * 2)
      }
      g.globalAlpha = 1
    }
    if (spread < 0.2) {
      const list: Light[] = SPREAD.map((_, i) => {
        const [x, y] = place(i, now)
        return { x: cols / 2 + Math.round(x), y: rows / 2 + Math.round(y), level: 255, lit: lit[i] < Infinity, pop: now - lit[i], near: near === i && Math.hypot(...mouse.map((v, k) => v - [w, h][k] / 2 - [x, y][k] * c)) < ROUND * c }
      })
      orbs.draw(lit[0] < Infinity ? list : list.slice(0, 1), { r: ROUND + (DOT - ROUND) * out, square: 0, glow: 16 - out * 12 }, pulse)
      g.drawImage(orbs.el, Math.round(w / 2 - cols / 2 * c), Math.round(h / 2 - rows / 2 * c), cols * c, rows * c)
    }
    if (out > 0) {
      const s = Math.round(FACE * held(out) / 4) * 4 - (now - last < 0.08 ? 8 : 0)
      if (drains(now)) {
        g.fillStyle = `rgb(255 255 255 / ${aimed() ? 90 : pulse * 100}%)`
        g.fillRect(b.x + CELL / 2 - s / 2 - 12, b.y + CELL / 2 - s / 2 - 12, s + 24, s + 24)
        g.clearRect(b.x + CELL / 2 - s / 2 - 8, b.y + CELL / 2 - s / 2 - 8, s + 16, s + 16)
      }
      g.fillStyle = paint()
      g.fillRect(b.x + CELL / 2 - s / 2, b.y + CELL / 2 - s / 2, s, s)
    }
    const paid = air.draw(now, b, -1)
    if (paid) {
      stage.hue += paid
      hue.set(stage.hue)
      hue.el.hidden = false
    }
    el.style.cursor = dark().length || drains(now) && aimed() ? 'pointer' : ''
    if (clicks === CLICKS && stage.hue === CLICKS && left === Infinity) left = now + 0.3
    if (!over && now > left + LEAVE) {
      over = true
      done(stage)
      setTimeout(close, SHOWN * 1000)
    }
    raf = requestAnimationFrame(frame)
  }
  const close = () => {
    cancelAnimationFrame(raf)
    removeEventListener('resize', size)
    el.remove()
  }
  el.onpointermove = e => mouse = [e.clientX / scale, e.clientY / scale]
  el.onpointerdown = e => {
    if (e.button) return
    mouse = [e.clientX / scale, e.clientY / scale]
    click()
  }
  addEventListener('resize', size)
  size()
  frame()
  return close
}
