import './stage.css'
import './dock.css'
import type { Look } from '../../data/colors'
import { save } from '../../core/save/save'
import { press, reveal, stats, step, type Stage } from '../../core/rules/stage'
import { back } from '../back/back'
import { board } from '../board/board'
import type { Box } from '../board/view'
import { fit } from '../frame/fit'
import { laps } from '../lap/laps'
import { fadeIn, fadeOut } from '../look/fade'
import { paint } from '../look/paint'
import { place } from '../place/place'
import { cross } from './icon'
import { input } from './input'
import { panel } from './panel'
import { readout } from './readout'
import { arrive } from './arrive'
import { goalOf, rooms } from './room'
import { total } from './total'

const SAVE = 5, AWAY = 0.5

export function stageScreen(stage: Stage, look: Look, fresh: boolean, leave: () => void, room = rooms.side, from?: number[]) {
  const el = document.createElement('main'), hue = total(), corner = document.createElement('div'), field = document.createElement('div')
  const sky = back(look), tiles = board(stage, look), air = laps(look, stage, tiles.eye.few), clock = () => performance.now() / 1000
  const side = panel(stage, () => {
    show()
    save(stage, air.flying())
  })
  const read = readout(stage)
  let empty = fresh && !matchMedia('(prefers-reduced-motion: reduce)').matches ? place(stage, look) : null
  let box: Box, scale = 1, was = clock(), kept = was, raf = 0
  el.className = `stage ${room.name}`
  corner.className = 'corner'
  field.className = 'field'
  corner.innerHTML = `<button class="leave" aria-label="Back">${cross}</button>`
  paint(el, look)
  field.append(tiles.el)
  el.append(sky.el, hue.el, corner, field, side.el, air.el, side.tip, read.el, hue.label)
  if (empty) {
    field.after(empty.el)
    el.classList.add('placing')
  }
  document.body.append(el)
  if (!from) fadeIn(el)

  const show = () => {
    hue.set(stage.hue)
    reveal(stage)
    side.update()
  }
  const give = (e: Event) => {
    stage.hue += (e as CustomEvent<number>).detail
    show()
  }
  const follow = () => box = { ...tiles.eye.box, y: tiles.eye.box.y + room.top }
  const size = () => {
    const { w, h, scale: k } = fit(el)
    scale = k
    tiles.size(w - room.side, h - room.top - room.bottom)
    follow()
    air.size(w, h, [0, room.top, w - room.side, h - room.top - room.bottom], goalOf(room, h))
    sky.size(w, h, [box.x, box.y, box.w, box.h])
    empty?.size(w, h, box)
  }
  const mouse = input(field, stage, tiles, () => scale, () => !!empty, i => {
    const now = clock(), hue = press(stage, i)
    air.blink(i, now)
    air.add(i, hue, now, box)
  })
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
      if (empty.over(now)) tiles.draw(now)
      if (empty.draw(now)) filled()
      return raf = requestAnimationFrame(frame)
    }
    step(stage, dt, (i, hue, twice) => {
      if (away) return paid += hue
      air.blink(i, now, Math.min(1, 5 * lap))
      if (twice) tiles.whiten(i, now)
      air.add(i, hue, now, box)
    }, i => air.blink(i, now))
    sky.draw(now)
    tiles.draw(now)
    follow()
    mouse.aim()
    paid += air.draw(now, box, mouse.hover)
    read.draw(mouse.over, box)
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
    stageScreen(stage, look, false, leave, room)
  }, true)
  addEventListener('pagehide', keep)
  addEventListener('hue', give)
  size()
  if (from) arrive(el, from, scale)
  addEventListener('resize', size)
  show()
  frame()
  return close
}
