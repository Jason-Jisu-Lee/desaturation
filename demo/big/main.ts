import '../../ui/look/look.css'
import '../../ui/stage/stage.css'
import './big.css'
import { looks } from '../../data/colors'
import { short } from '../../core/rules/short'
import { worthOf } from '../../core/rules/worth'
import { back } from '../../ui/back/back'
import { tile } from '../../ui/lap/blink'
import { numbers } from '../../ui/lap/numbers'
import { fonts } from '../../ui/look/font'
import { paint } from '../../ui/look/paint'
import { total } from '../../ui/stage/total'
import { bar } from './bar'
import { card } from './card'
import { eye } from './eye'
import { spread } from './spread'
import { SIDE, wall } from './wall'

const NAV = 44, TOP = 88, BLINK = 0.07, SLOWEST = 1 / 55, PATIENCE = 0.5, PACES = [[0.5, 1], [10, 12], [100, 500]], WORK = [1, 8, 40], LEVELS = [[2, 1], [1, 1], [1, 2]]

const part = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)))

async function begin() {
  await fonts
  const { pic, colors, worth } = await wall(), look = looks.ink, life = spread(), el = document.createElement('main'), field = document.createElement('div'), air = Object.assign(document.createElement('canvas'), { className: 'laps' }), g = air.getContext('2d')!
  const hue = total(), sky = back(look), top = bar(), count = numbers(SIDE), runs = new Map<number, number>()
  let pace = 1, work = 1, level = 0, zero = performance.now(), was = 0, paid = 0, own = 0, late = 0, scale = 1, blinks: [number, number][] = [], frames = 0, since = 0, blank = true, shownAll = false
  const clock = () => (performance.now() - zero) / 1000
  const gpu = card(pic, colors, life, all => hue.set(paid = all))
  const cam = eye(field, () => scale, (x, y) => {
    const i = y * SIDE + x, now = clock(), left = worthOf(colors[pic[i]]) - life.gone(x, y, now) - gpu.poked(i), gain = Math.min(left, PACES[pace][1])
    if (left <= 0) return
    shownAll = false
    blinks.push([i, now])
    if (life.renders(x, y, now) < 0 && life.start(x, y, now)) return
    if (gpu.poke(i, gain)) count.add(i, gain, false, 0)
  })
  const over = () => {
    zero = performance.now()
    was = own = 0
    blinks = []
    runs.clear()
    life.clear(...PACES[pace] as [number, number])
    gpu.wipe()
    hue.set(paid = 0)
    shownAll = false
  }
  const size = () => {
    const d = devicePixelRatio, w = Math.floor(innerWidth * d), h = Math.floor((innerHeight - NAV) * d)
    scale = 1 / d
    Object.assign(el.style, { width: w + 'px', height: h + 'px', transform: `scale(${scale})` })
    Object.assign(air, { width: w, height: h - TOP })
    cam.size(w, h - TOP)
    const { x, y, w: bw, h: bh } = cam.box
    sky.size(w, h, [x, y + TOP, bw, bh])
    level = late = 0
  }
  const tell = (now: number) => {
    if (!cam.few()) return runs.clear()
    const { box, view } = cam, gain = PACES[pace][1]
    for (let y = Math.max(0, Math.floor(-box.y / box.cell)); y < SIDE && box.y + y * box.cell < view.h; y++) for (let x = Math.max(0, Math.floor(-box.x / box.cell)); x < SIDE && box.x + x * box.cell < view.w; x++) {
      const i = y * SIDE + x, n = life.renders(x, y, now), before = runs.get(i) ?? n
      runs.set(i, n)
      if (n > before && worthOf(colors[pic[i]]) > life.gone(x, y, now) + gpu.poked(i)) for (let k = Math.max(0, before); k < n; k++) count.add(i, gain, true, 0)
    }
  }
  const over2d = (now: number) => {
    const at = cam.over(), { box } = cam, busy = count.any() || blinks.length > 0 || !!at
    if (busy || !blank) g.clearRect(0, 0, air.width, air.height)
    blank = !busy
    const near = { ...box, w: SIDE * box.cell }
    g.fillStyle = '#fff'
    if (at && box.cell >= 6) {
      g.globalAlpha = 0.08
      g.fillRect(...tile(at[1] * SIDE + at[0], near))
    }
    blinks = blinks.filter(([, from]) => now - from < BLINK)
    for (const [i, from] of blinks) {
      g.globalAlpha = now - from < BLINK / 2 ? 0.4 : 0.18
      const [x, y, w, h] = tile(i, near), grow = Math.max(0, 3 - w) / 2
      g.fillRect(x - grow, y - grow, w + grow * 2, h + grow * 2)
    }
    g.globalAlpha = 1
    count.draw(g, now, near, cam.few())
  }
  const frame = () => {
    requestAnimationFrame(frame)
    const now = clock(), dt = now - was, [rate, gain] = PACES[pace]
    was = now
    if (now - since > 0.5 || now < since) {
      if (now > since) top.say(Math.round(frames / (now - since)))
      since = now
      frames = 0
    }
    frames++
    if (dt < 0.25) late = Math.max(0, late + (dt > SLOWEST ? dt : -dt))
    if (late > PATIENCE) {
      late = 0
      level = Math.min(LEVELS.length - 1, level + 1)
    }
    cam.step(dt)
    own += (rate * gain - own) * Math.min(1, dt * 6)
    sky.draw(now)
    tell(now)
    over2d(now)
    const moved = cam.stirred(), done = paid === worth
    if (moved || !shownAll || !done && life.waves().length) gpu.draw(now, cam, rate > 1 / 0.7 ? part(own, 400, 460) : 0, part(own, 2200, 4300), ...LEVELS[level] as [number, number], work)
    shownAll = !life.waves().length || done
    if (!done) gpu.count(now, work)
  }
  top.row('renders per second', PACES.map(([n]) => String(n)), pace, n => {
    pace = n
    life.change(clock(), ...PACES[n] as [number, number])
    gpu.again()
  })
  top.row('computer', ['Yours', 'Average laptop', 'Old laptop'], 0, n => {
    work = WORK[n]
    level = late = 0
  })
  top.end(over)
  el.className = 'stage big'
  paint(el, look)
  field.className = 'field'
  field.append(gpu.el, air)
  el.append(sky.el, hue.el, field)
  document.body.append(top.nav, el)
  document.title = `Desaturation, ${short(SIDE * SIDE)} pixels`
  over()
  size()
  addEventListener('resize', size)
  Object.assign(window, { trial: { life, eye: cam, force: (n: number) => work = n, state: () => ({ level, paid, worth, colors: colors.length }) } })
  frame()
}

begin()
