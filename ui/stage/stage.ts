import './stage.css'
import type { Look } from '../../data/colors'
import { save } from '../../core/save/save'
import { black, press, reveal, stats, step, tutorial, type Stage } from '../../core/rules/stage'
import { back } from '../back/back'
import { board } from '../board/board'
import type { Box } from '../board/view'
import { fit } from '../frame/fit'
import { laps } from '../lap/laps'
import { fadeIn, fadeOut } from '../look/fade'
import { paint } from '../look/paint'
import { nav, type Exits } from '../nav/nav'
import { place } from '../place/place'
import { input } from './input'
import { panel } from './panel'
import { readout } from './readout'
import { arrive } from './arrive'
import { GOAL, SIDE, TOP } from './room'
import { total } from './total'

const SAVE = 5, AWAY = 0.5, REST = 1.2

export function stageScreen(stage: Stage, look: Look, fresh: boolean, exits: Exits, from?: number[]) {
  const el = document.createElement('main'), hue = total(), field = document.createElement('div')
  const sky = back(look), tiles = board(stage, look), air = laps(look, stage, tiles.eye.few), clock = () => performance.now() / 1000
  const side = panel(stage, () => {
    show()
    save(stage, air.flying())
  })
  const read = readout(stage), first = tutorial(stage)
  const go = (then: () => void) => {
    if (el.inert) return
    fadeOut(el).then(() => {
      close()
      then()
    })
  }
  const corner = nav(() => go(exits.menu), () => go(exits.reset), () => go(exits.shop))
  let empty = fresh && !matchMedia('(prefers-reduced-motion: reduce)').matches ? place(stage, look) : null
  let box: Box, scale = 1, was = clock(), kept = was, done = Infinity, raf = 0
  el.className = 'stage'
  el.classList.toggle('first', first)
  field.className = 'field'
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
  const follow = () => box = { ...tiles.eye.box, y: tiles.eye.box.y + TOP }
  const size = () => {
    const { w, h, scale: k } = fit(el)
    scale = k
    tiles.size(w - SIDE, h - TOP)
    follow()
    air.size(w, h, [0, TOP, w - SIDE, h - TOP], GOAL)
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
    if (first && done === Infinity && black(stage) && !air.flying()) done = now + REST
    if (now > done) go(exits.shop)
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
  el.addEventListener('webglcontextlost', e => e.preventDefault(), true)
  el.addEventListener('webglcontextrestored', () => {
    if (!el.isConnected) return
    close()
    stageScreen(stage, look, false, exits)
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
