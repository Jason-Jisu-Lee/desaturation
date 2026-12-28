import './stage.css'
import type { Look } from '../../data/colors'
import { save } from '../../core/save/save'
import { press, reveal, running, stats, step, type Stage } from '../../core/rules/stage'
import { short } from '../../core/rules/short'
import { back } from '../back/back'
import { board, type Box } from '../board/board'
import { face } from '../board/face'
import { fit } from '../frame/fit'
import { laps } from '../lap/laps'
import { fadeIn, fadeOut } from '../look/fade'
import { paint } from '../look/paint'
import { place } from '../place/place'
import { cross, endless } from './icon'
import { panel } from './panel'
import { readout } from './readout'

const TOP = 88, SIDE = 440, SAVE = 5, AWAY = 0.5

export function stageScreen(stage: Stage, look: Look, fresh: boolean, leave: () => void) {
  const el = document.createElement('main'), hue = document.createElement('p'), corner = document.createElement('div'), field = document.createElement('div')
  const sky = back(look), tiles = board(stage, look), air = laps(look, stage), clock = () => performance.now() / 1000
  const side = panel(stage, () => {
    show()
    save(stage, air.flying())
  })
  const read = readout(stage)
  let empty = fresh && !matchMedia('(prefers-reduced-motion: reduce)').matches ? place(stage, look) : null
  let box: Box, scale = 1, over = -1, hover = -1, was = clock(), kept = was, raf = 0
  el.className = 'stage'
  hue.className = 'hue'
  corner.className = 'corner'
  field.className = 'field'
  corner.innerHTML = `<button class="leave" aria-label="Back">${cross}</button>`
  paint(el, look)
  field.append(tiles.el)
  el.append(sky.el, hue, corner, field, side.el, air.el, side.tip, read.el)
  if (empty) {
    field.after(empty.el)
    el.classList.add('placing')
  }
  document.body.append(el)
  fadeIn(el)

  const show = () => {
    hue.innerHTML = stage.hue === Infinity ? endless : short(stage.hue).replace(/\d/g, '<i>$&</i>')
    reveal(stage)
    side.update()
  }
  const give = (e: Event) => {
    stage.hue += (e as CustomEvent<number>).detail
    show()
  }
  const size = () => {
    const { w, h, scale: k } = fit(el)
    scale = k
    over = hover = -1
    box = { ...tiles.size(w - SIDE, h - TOP) }
    box.y += TOP
    air.el.width = w
    air.el.height = h
    sky.size(w, h, [box.x, box.y, box.w, box.h])
    empty?.size(w, h, box, w - SIDE, h - TOP)
  }
  const point = (e: PointerEvent) => {
    if (empty) return
    const r = field.getBoundingClientRect(), i = over = tiles.hit((e.clientX - r.x) / scale, (e.clientY - r.y) / scale)
    hover = i >= 0 && stage.worth[i] && (stage.started[i] || stage.moves) ? i : -1
    field.style.cursor = hover < 0 ? '' : 'pointer'
  }
  const hit = (i: number) => {
    const now = clock(), awake = running(stage, i)
    if (press(stage, i) && awake) air.blink(i, now, '#000')
  }
  field.onpointermove = point
  field.onpointerleave = () => over = hover = -1
  field.oncontextmenu = e => e.preventDefault()
  field.onpointerdown = e => {
    if (e.button) return
    point(e)
    if (hover >= 0) hit(hover)
  }
  const filled = () => {
    empty?.drop()
    empty?.el.remove()
    empty = null
    el.classList.remove('placing')
  }
  const frame = () => {
    const now = clock(), dt = now - was, away = dt > AWAY, { lap } = stats(stage)
    let paid = 0
    was = now
    if (empty) {
      sky.draw(now)
      tiles.draw(now)
      if (empty.draw(now)) filled()
      return raf = requestAnimationFrame(frame)
    }
    step(stage, dt, (i, hue, twice) => {
      if (away) return paid += hue
      air.blink(i, now, '#fff', Math.min(1, 5 * lap))
      if (twice) tiles.whiten(i, now)
      air.add(i, hue, now, face(stage, i), box.cell)
    }, i => air.blink(i, now))
    if (hover >= 0 && !stage.worth[hover]) {
      hover = -1
      field.style.cursor = ''
    }
    sky.draw(now)
    tiles.draw(now)
    paid += air.draw(now, box, hover)
    read.draw(over, box)
    if (paid) {
      stage.hue += paid
      show()
    }
    if (now - kept > SAVE) {
      kept = now
      save(stage, air.flying())
    }
    raf = requestAnimationFrame(frame)
  }
  const keep = () => {
    const now = clock()
    if (!empty) step(stage, now - was, (_, hue) => stage.hue += hue)
    was = now
    save(stage, air.flying())
  }
  const close = () => {
    keep()
    stage.hue += air.flying()
    cancelAnimationFrame(raf)
    removeEventListener('resize', size)
    removeEventListener('pagehide', keep)
    removeEventListener('hue', give)
    empty?.drop()
    sky.drop()
    tiles.drop()
    el.remove()
  }
  corner.querySelector('button')!.onclick = () => fadeOut(el).then(() => {
    close()
    leave()
  })
  el.addEventListener('webglcontextlost', e => e.preventDefault(), true)
  el.addEventListener('webglcontextrestored', () => {
    if (!el.isConnected) return
    close()
    stageScreen(stage, look, false, leave)
  }, true)
  addEventListener('pagehide', keep)
  addEventListener('hue', give)
  size()
  addEventListener('resize', size)
  show()
  frame()
  return close
}
