import '../stage/stage.css'
import './opening.css'
import { toRgb } from '../../core/rules/worth'
import { firstStage } from '../../core/rules/stage'
import { fit } from '../frame/fit'
import { fadeOut } from '../look/fade'
import { lights, type Light } from './lights'
import { CUT, drawShades, shade } from './shades'

const SPREAD = [[0, -16], [-15, 9], [15, 9]], ROUND = 22, SQUARE = 16, LAST = 8
const APART = 0.5, WAIT = 0.9, JOIN = 1, REST = 0.4, OPEN = 0.5, ADMIRE = 1.3, HOLD = 0.9

const part = (now: number, from: number, long: number) => Math.min(1, Math.max(0, (now - from) / long)), ease = (k: number) => k * k * (3 - 2 * k), held = (k: number) => Math.ceil(k * 8) / 8

export function opening(done: () => void) {
  const el = document.createElement('main'), canvas = document.createElement('canvas'), g = canvas.getContext('2d')!, count = document.createElement('p'), air = lights(), pink = toRgb(firstStage().first[0])
  const lit = [Infinity, Infinity, Infinity], clock = () => performance.now() / 1000
  let c = 8, w = 0, h = 0, scale = 1, raf = 0, mouse = [-1e4, -1e4], bits = 1, cut = -1, over = false
  el.className = 'stage opening'
  el.append(canvas, count)
  document.body.append(el)

  const dark = () => [0, 1, 2].filter(i => lit[i] === Infinity && (!i || lit[0] < Infinity))
  const joined = () => Math.max(...lit) + WAIT, opened = () => joined() + JOIN + REST, closed = () => bits < LAST ? Infinity : cut + ADMIRE
  const place = (i: number, now: number) => {
    const apart = ease(part(now, lit[0] + 0.3, APART)) * (1 - ease(part(now, joined(), JOIN)))
    return [SPREAD[i][0] * apart, SPREAD[i][1] * apart]
  }
  const nearest = (now: number) => {
    const far = (i: number) => Math.hypot(...place(i, now).map((v, k) => v * c + [w, h][k] / 2 - mouse[k]))
    return dark().sort((a, b) => far(a) - far(b))[0] ?? -1
  }
  const click = () => {
    const now = clock(), i = nearest(now)
    if (i >= 0) lit[i] = now
    else if (now > opened() + OPEN && bits < LAST) {
      bits++
      cut = now
    }
  }
  const size = () => {
    ({ w, h, scale } = fit(el))
    canvas.width = w
    canvas.height = h
    c = h >= 900 ? 8 : 6
    air.size(Math.ceil(w / c / 2) * 2, Math.ceil(h / c / 2) * 2)
  }
  const frame = () => {
    const now = clock(), join = ease(part(now, joined(), JOIN)), open = held(ease(part(now, opened(), OPEN)) * (1 - ease(part(now, closed(), OPEN)))), age = now - cut, cols = air.el.width, rows = air.el.height
    const pulse = 0.3 + Math.round((Math.sin(now * 4) + 1) * 2) / 4 * 0.25, near = nearest(now), up = Math.round(open * 19), kick = cut > 0 && age > CUT && age < CUT + 0.1 ? 1 : 0, value = age < CUT ? bits - 1 : bits
    const list: Light[] = SPREAD.map((_, i) => {
      const [x, y] = place(i, now)
      return { x: cols / 2 + Math.round(x), y: rows / 2 + Math.round(y) - up, level: shade(pink[i], Math.max(1, value)), lit: lit[i] < Infinity, pop: now - lit[i], near: near === i && Math.hypot(...mouse.map((v, k) => v - [w, h][k] / 2 - [x, y][k] * c)) < ROUND * c }
    })
    g.clearRect(0, 0, w, h)
    if (open) {
      const unit = h >= 900 ? 4 : 3
      drawShades(g, pink, bits, age, pulse, { x: Math.floor(w / 2 - unit * 128), y: Math.round(h / 2) + c * 8, w: unit * 256, h: c * 6, gap: c * 3, open, from: SQUARE * 2 * c })
    }
    air.draw(lit[0] < Infinity ? list : list.slice(0, 1), { r: ROUND + (SQUARE - ROUND) * join + kick, square: join, glow: 16 - join * 6 }, pulse)
    g.imageSmoothingEnabled = false
    g.drawImage(air.el, Math.round(w / 2 - cols / 2 * c), Math.round(h / 2 - rows / 2 * c), cols * c, rows * c)
    count.hidden = open < 1
    count.textContent = `${2 ** Math.max(1, value)} shades`
    count.style.top = Math.round(h / 2) + c * 36 + 'px'
    el.style.cursor = dark().length || open === 1 && bits < LAST ? 'pointer' : ''
    if (!over && now > closed() + OPEN + HOLD) {
      over = true
      fadeOut(el).then(() => {
        if (!el.isConnected) return
        close()
        done()
      })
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
