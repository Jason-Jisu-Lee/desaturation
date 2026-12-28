import '../stage/stage.css'
import '../stage/dock.css'
import './opening.css'
import { firstStage, press, type Stage } from '../../core/rules/stage'
import { colorOf, toRgb } from '../../core/rules/worth'
import type { Look } from '../../data/colors'
import { fit } from '../frame/fit'
import { laps } from '../lap/laps'
import { paint } from '../look/paint'
import { HOLD, PAN } from '../stage/arrive'
import { goalOf, middleOf, type Room } from '../stage/room'
import { total } from '../stage/total'
import { hole } from './hole'
import { lights, type Light } from './lights'
import { notice } from './notice'
import { ring } from './ring'

const SPREAD = [[0, -16], [15, 9], [-15, 9]], ROUND = 22, DOT = 3, CELL = 256, FACE = 232, CLICKS = 10
const WAIT = 0.9, FLY = 0.9, SWEEP = 1.4, SPIN = 2.2, CLOSE = 0.7, OPEN = 1.3

const part = (now: number, from: number, long: number) => Math.min(1, Math.max(0, (now - from) / long)), ease = (k: number) => k * k * (3 - 2 * k), held = (k: number) => Math.ceil(k * 10) / 10

export function opening(look: Look, room: Room, done: (stage: Stage, from: number[]) => void) {
  const el = document.createElement('main'), canvas = document.createElement('canvas'), g = canvas.getContext('2d')!, stage = firstStage(), first = stage.first[0], hue = total()
  const orbs = lights(), wheel = ring(), gap = hole(), air = laps(look, stage, () => true), clock = () => performance.now() / 1000, lit = [Infinity, Infinity, Infinity]
  let c = 8, w = 0, h = 0, scale = 1, raf = 0, mouse = [-1e4, -1e4], outer = 296, begun = Infinity, clicks = 0, last = -Infinity, left = Infinity, built = Infinity
  el.className = `stage opening ${room.name}`
  hue.el.hidden = true
  paint(el, look)
  el.append(canvas, hue.el, air.el)
  document.body.append(el)

  const dark = () => begun === Infinity ? [] : [0, 1, 2].filter(i => lit[i] === Infinity && (!i || lit[0] < Infinity))
  const flown = () => Math.max(...lit) + WAIT, swept = () => flown() + FLY, spun = () => swept() + SWEEP + 0.2, ready = () => spun() + SPIN + 0.3
  const place = (i: number, now: number) => {
    const apart = ease(part(now, lit[0] + 0.3, 0.5)), out = ease(part(now, flown(), FLY)), a = i * Math.PI * 2 / 3, r = (outer - 20) / c
    return [Math.sin(a) * r, -Math.cos(a) * r].map((v, k) => SPREAD[i][k] * apart * (1 - out) + v * out)
  }
  const nearest = (now: number) => {
    const far = (i: number) => Math.hypot(...place(i, now).map((v, k) => v * c + [w, h][k] / 2 - mouse[k]))
    return dark().sort((a, b) => far(a) - far(b))[0] ?? -1
  }
  const box = () => ({ x: Math.floor((w - CELL) / 2), y: Math.floor((h - CELL) / 2), w: CELL, h: CELL, cell: CELL })
  const aimed = () => Math.max(Math.abs(mouse[0] - w / 2), Math.abs(mouse[1] - h / 2)) < FACE / 2, drains = (now: number) => now > ready() && clicks < CLICKS
  const click = () => {
    const now = clock(), i = nearest(now)
    if (i >= 0) return void (lit[i] = now)
    if (!drains(now) || !aimed()) return
    air.blink(0, now)
    air.add(0, press(stage, 0), now, box())
    clicks++
    last = now
  }
  const size = () => {
    ({ w, h, scale } = fit(el))
    canvas.width = w
    canvas.height = h
    c = h >= 900 ? 8 : 6
    outer = h >= 900 ? 296 : 228
    const cols = Math.ceil(w / c / 2) * 2, rows = Math.ceil(h / c / 2) * 2
    orbs.size(cols, rows)
    gap.size(cols, rows)
    wheel.size(outer, h >= 900 ? 40 : 32, 4)
    air.size(w, h, [0, 0, w, h], goalOf(room, h))
  }
  const cover = (from: HTMLCanvasElement) => g.drawImage(from, Math.round(w / 2 - from.width / 2 * c), Math.round(h / 2 - from.height / 2 * c), from.width * c, from.height * c)
  const show = (now: number) => {
    const out = ease(part(now, flown(), FLY)), spread = part(now, swept(), SWEEP), turn = part(now, spun(), SPIN), spin = 1 - (1 - turn) ** 3, tone = held(part(spin, 0.6, 0.4)), close = held(part(now, left, CLOSE)) ** 2
    const pulse = 0.3 + Math.round((Math.sin(now * 4) + 1) * 2) / 4 * 0.25, near = nearest(now), own = colorOf(stage.worth[0])[0], at = clicks ? own : spin * first[0], x = w / 2, y = h / 2
    g.fillStyle = `rgb(${(turn ? toRgb([Math.floor(at), 100 + (first[1] - 100) * tone, 50 + (first[2] - 50) * tone]) : [255, 255, 255]).join()})`
    if (spread > 0) {
      wheel.draw({ spread, tone, at: turn ? at : -999, left: clicks ? own : 255, hot: now - last < 0.12 ? own + 1 : -1, close, first })
      g.drawImage(wheel.el, x - wheel.el.width * 2, y - wheel.el.width * 2, wheel.el.width * 4, wheel.el.width * 4)
      const a = (Math.floor(at) + 0.5) / 128 * Math.PI
      if (turn && !close) for (let d = FACE / 2; d < outer * 0.86; d += 4) g.fillRect(Math.floor((x + Math.sin(a) * d) / 4) * 4 - 4, Math.round((y - Math.cos(a) * d) / 4) * 4 - 4, 8, 8)
    }
    if (spread < 0.2) {
      const grow = begun === Infinity ? 0 : held(ease(part(now, begun, 0.3))), list: Light[] = SPREAD.map((_, i) => {
        const [u, v] = place(i, now)
        return { x: orbs.el.width / 2 + Math.round(u), y: orbs.el.height / 2 + Math.round(v), level: 255, lit: lit[i] < Infinity, pop: now - lit[i], near: near === i && Math.hypot(mouse[0] - x - u * c, mouse[1] - y - v * c) < ROUND * c }
      })
      orbs.draw(!grow ? [] : lit[0] < Infinity ? list : list.slice(0, 1), { r: (ROUND + (DOT - ROUND) * out) * grow, square: 0, glow: 16 - out * 12 }, pulse)
      cover(orbs.el)
    }
    if (!out) return
    const s = Math.round(FACE * held(out) / 4) * 4 - (now - last < 0.08 ? 8 : 0)
    if (drains(now)) {
      const ink = g.fillStyle
      g.fillStyle = `rgb(255 255 255 / ${aimed() ? 90 : pulse * 100}%)`
      g.fillRect(x - s / 2 - 12, y - s / 2 - 12, s + 24, s + 24)
      g.clearRect(x - s / 2 - 8, y - s / 2 - 8, s + 16, s + 16)
      g.fillStyle = ink
    }
    g.fillRect(x - s / 2, y - s / 2, s, s)
  }
  const frame = () => {
    const now = clock()
    g.clearRect(0, 0, w, h)
    g.imageSmoothingEnabled = false
    if (built === Infinity) show(now)
    else {
      const [x, y] = middleOf(room, w, h), k = ease(part(now, built + HOLD, PAN)), far = Math.hypot(w, h) / c / 2 + 60
      gap.draw(gap.el.width / 2 + (x - w / 2) / c * k, gap.el.height / 2 + (y - h / 2) / c * k, CELL / 2 / c + part(now, built, OPEN) ** 1.8 * far, toRgb(colorOf(stage.worth[0])))
      cover(gap.el)
      if (now > built + OPEN) return close()
    }
    const paid = air.draw(now, box(), -1)
    if (paid) {
      stage.hue += paid
      hue.set(stage.hue)
      hue.el.hidden = false
    }
    el.style.cursor = dark().length || drains(now) && aimed() ? 'pointer' : ''
    if (clicks === CLICKS && stage.hue === CLICKS && left === Infinity) left = now + 0.2
    if (built === Infinity && now > left + CLOSE + 0.1) {
      const [x, y] = middleOf(room, w, h)
      built = now
      el.classList.add('built')
      done(stage, [Math.floor(w / 2) - x, Math.floor(h / 2) - y])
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
  notice(el, () => scale, () => begun = clock())
  frame()
  return close
}
