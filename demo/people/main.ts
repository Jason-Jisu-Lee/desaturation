import '../../ui/look/look.css'
import '../../ui/stage/stage.css'
import '../big/big.css'
import './people.css'
import { looks } from '../../data/colors'
import { short } from '../../core/rules/short'
import { fonts } from '../../ui/look/font'
import { paint } from '../../ui/look/paint'
import { bar } from '../big/bar'
import { spread } from '../big/spread'
import { SIDE, wall } from '../big/wall'
import { card } from './card'
import { eye } from './eye'
import { FIRST as START, GROW, UNIT } from './shader'
import { words } from './words'

const NAV = 44, FIRST: [number, number] = [2999, 715], LOOK = 1.2, DIVE = 8, STAY = 2.8, SLOWEST = 1 / 55, PATIENCE = 0.5, LEVELS = [[2, 1], [1, 1], [1, 2]]

async function begin() {
  await fonts
  const { pic, colors } = await wall(), life = spread(GROW, START), el = document.createElement('main'), field = document.createElement('div'), top = bar(), told = document.createElement('p'), sum = document.createElement('b'), know = document.createElement('span')
  let zero = performance.now(), was = 0, scale = 1, level = 0, late = 0, frames = 0, since = 0, tap: [number, number, number] = [-1, -1, 0], leave = Infinity, struck = 0, first: [number, number] = FIRST, dived = false
  const clock = () => (performance.now() - zero) / 1000
  const gpu = await card(pic, colors, life, n => {
    sum.textContent = short(n)
    know.textContent = n === 1 ? 'knows you are here' : 'know you are here'
    told.classList.toggle('off', !n)
  })
  const say = words()
  const cam = eye(field, () => scale, (x, y) => {
    const now = clock()
    if (cam.flying() && !dived) return
    tap = [x, y, now]
    if (life.renders(x, y, now) >= 0 || !life.start(x, y, now)) return
    if (life.waves().length > 1 || cam.box.cell < UNIT) return
    first = [x, y]
    leave = now + STAY
    struck = now
  })
  const over = () => {
    zero = performance.now()
    was = since = frames = 0
    tap = [-1, -1, 0]
    leave = Infinity
    dived = false
    life.clear(1, 1)
    gpu.again()
    told.classList.add('off')
    cam.whole()
    cam.fly(FIRST[0] + 0.5, FIRST[1] + 0.5, cam.max(), LOOK, DIVE)
  }
  const size = () => {
    const d = devicePixelRatio, w = Math.floor(innerWidth * d), h = Math.floor((innerHeight - NAV) * d)
    scale = 1 / d
    Object.assign(el.style, { width: w + 'px', height: h + 'px', transform: `scale(${scale})` })
    cam.size(w, h)
    level = late = 0
  }
  const frame = () => {
    requestAnimationFrame(frame)
    const now = clock(), dt = now - was
    was = now
    if (now - since > 0.5) {
      top.say(Math.round(frames / (now - since)))
      since = now
      frames = 0
    }
    frames++
    if (dt < 0.25) late = Math.max(0, late + (dt > SLOWEST ? dt : -dt))
    if (late > PATIENCE) {
      late = 0
      level = Math.min(LEVELS.length - 1, level + 1)
    }
    cam.step(now, dt, START / GROW * (Math.exp(GROW * (now - struck)) - 1))
    dived ||= !cam.flying()
    if (now > leave) {
      leave = Infinity
      cam.follow(first[0] + 0.5, first[1] + 0.5, now)
    }
    const { box, view } = cam, [most, shrink] = LEVELS[level], at = cam.middle(), still = box.cell >= UNIT && box.cell % UNIT === 0
    gpu.draw(now, { ...box, ...view, mouse: cam.gaze(), tap, time: now, samples: still ? 1 : most, shrink: box.cell < UNIT ? shrink : 1 })
    say.draw(at ? at[1] * SIDE + at[0] : -1, now, at ? now - life.born(...at) : -1)
    if (life.waves().length) gpu.count(now)
  }
  top.end(over)
  el.className = 'stage people'
  paint(el, looks.ink)
  field.className = 'field'
  told.className = 'told off'
  told.append(sum, know)
  field.append(gpu.el)
  el.append(field, told, say.el)
  document.body.append(top.nav, el)
  size()
  over()
  addEventListener('resize', size)
  Object.assign(window, { trial: { life, cam, clock, colors } })
  frame()
}

begin()
