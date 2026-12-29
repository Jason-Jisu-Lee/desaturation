import '../stage/stage.css'
import './opening.css'
import { hit } from '../../core/rules/run'
import { firstStage, type Stage } from '../../core/rules/stage'
import { colorOf, toRgb } from '../../core/rules/worth'
import type { Look } from '../../data/colors'
import { fit } from '../frame/fit'
import { laps } from '../lap/laps'
import { paint } from '../look/paint'
import { middleOf } from '../stage/room'
import { total } from '../stage/total'
import { dial } from './dial'
import { hole } from './hole'
import type { Light } from './lights'
import { notice } from './notice'

const SPREAD = [[0, -32], [30, 18], [-30, 18]], ROUND = 44, DOT = 6, CELL = 256, FACE = 232, CLICKS = 6
const WAIT = 0.9, FLY = 0.9, SWEEP = 1.4, SPIN = 2.2, CLOSE = 0.6, MOVE = 0.8, OPEN = 1.1

const part = (now: number, from: number, long: number) => Math.min(1, Math.max(0, (now - from) / long)), ease = (k: number) => k * k * (3 - 2 * k), settle = (k: number) => 1 - (1 - ease(k)) ** 2

export function opening(look: Look, done: (stage: Stage) => void) {
  const el = document.createElement('main'), canvas = document.createElement('canvas'), g = canvas.getContext('2d')!, stage = firstStage(), first = stage.first[0], hue = total()
  const wheel = dial(), gap = hole(), air = laps(stage), clock = () => performance.now() / 1000, lit = [Infinity, Infinity, Infinity]
  let c = 4, w = 0, h = 0, scale = 1, raf = 0, mouse = [-1e4, -1e4], outer = 296, begun = Infinity, clicks = 0, last = -Infinity, left = Infinity, built = Infinity, under: HTMLElement | null = null
  el.className = 'stage opening'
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
    stage.started[0] = true
    hit(stage, 0, air.count)
    hue.set(stage.hue)
    hue.el.hidden = false
    clicks++
    if (clicks === CLICKS) left = now + 0.35
    last = now
  }
  const size = () => {
    ({ w, h, scale } = fit(el))
    canvas.width = w
    canvas.height = h
    c = h >= 900 ? 4 : 3
    outer = h >= 900 ? 296 : 228
    gap.size(Math.ceil(w / c / 2) * 2, Math.ceil(h / c / 2) * 2)
    wheel.size(w, h)
    air.size(w, h, [0, 0, w, h])
  }
  const cover = (from: HTMLCanvasElement) => g.drawImage(from, Math.round(w / 2 - from.width / 2 * c), Math.round(h / 2 - from.height / 2 * c), from.width * c, from.height * c)
  const show = (now: number) => {
    const out = ease(part(now, flown(), FLY)), spread = part(now, swept(), SWEEP), turn = part(now, spun(), SPIN), spin = 1 - (1 - turn) ** 3, tone = part(spin, 0.6, 0.4), close = ease(part(now, left, CLOSE))
    const idle = 0.42 + Math.sin(now * 4) * 0.12, near = nearest(now), own = colorOf(stage.worth[0])[0], at = clicks ? own : spin * first[0], x = Math.floor(w / 2), y = Math.floor(h / 2)
    const fill = turn ? toRgb([Math.floor(at), 100 + (first[1] - 100) * tone, 50 + (first[2] - 50) * tone]) : [255, 255, 255], grow = begun === Infinity ? 0 : settle(part(now, begun, 0.4))
    const list: Light[] = !grow || spread >= 0.2 ? [] : SPREAD.slice(0, lit[0] < Infinity ? 3 : 1).map((_, i) => {
      const [u, v] = place(i, now).map(n => n * c)
      return { x: u, y: v, lit: lit[i] < Infinity, pop: now - lit[i], near: near === i && Math.hypot(mouse[0] - x - u, mouse[1] - y - v) < ROUND * c }
    })
    wheel.draw({ outer, band: h >= 900 ? 40 : 32, spread, tone, at: turn ? at : -1, left: clicks ? own : 255, hot: now - last < 0.12 ? own + 1 : -1, close, first, fill }, list, { r: (ROUND + (DOT - ROUND) * out) * grow * c, glow: (32 - out * 24) * c, rim: c }, idle)
    g.drawImage(wheel.el, 0, 0)
    g.fillStyle = `rgb(${fill.join()})`
    if (!out) return
    const s = 2 * Math.round(FACE * out / 2 - 5 * (1 - part(now, last, 0.2)) ** 2)
    if (drains(now)) {
      const ink = g.fillStyle
      g.fillStyle = `rgb(255 255 255 / ${aimed() ? 90 : idle * 100}%)`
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
    const [x, y] = middleOf(w, h), k = 1 - settle(part(now, built, MOVE)), dx = Math.round((Math.floor(w / 2) - x) * k), dy = Math.round((Math.floor(h / 2) - y) * k)
    if (!under && now > ready() - 0.2) {
      done(stage)
      under = el.nextElementSibling as HTMLElement
    }
    if (under) under.style.translate = `${dx * scale}px ${dy * scale}px`
    if (built === Infinity) show(now)
    else {
      gap.draw(gap.el.width / 2 + (x + dx - w / 2) / c, gap.el.height / 2 + (y + dy - h / 2) / c, CELL / 2 / c + ease(part(now, built, OPEN)) * (Math.hypot(w, h) / c / 2 + 100), toRgb(colorOf(stage.worth[0])))
      cover(gap.el)
      g.clearRect(x + dx - CELL / 2, y + dy - CELL / 2, CELL, CELL)
      if (!dx && !dy) under!.classList.remove('arriving')
      if (now > built + OPEN) return close()
    }
    air.draw(now, box(), -1, true)
    el.style.cursor = dark().length || drains(now) && aimed() ? 'pointer' : ''
    if (built === Infinity && now > left + CLOSE) {
      built = now
      el.classList.add('built')
    }
    raf = requestAnimationFrame(frame)
  }
  const close = () => {
    cancelAnimationFrame(raf)
    removeEventListener('resize', size)
    air.drop()
    wheel.drop()
    if (under) under.inert = false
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
  notice(el, () => begun = clock())
  frame()
  return close
}
