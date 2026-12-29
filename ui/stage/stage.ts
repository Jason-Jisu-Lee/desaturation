import './stage.css'
import type { Look } from '../../data/colors'
import { save } from '../../core/save/save'
import { reveal } from '../../core/rules/buy'
import { nearest, press, ready, step } from '../../core/rules/run'
import { black, found, stats, tutorial, type Stage } from '../../core/rules/stage'
import { back } from '../back/back'
import { board } from '../board/board'
import type { Box } from '../board/view'
import { fit } from '../frame/fit'
import { laps } from '../lap/laps'
import { fadeIn, fadeOut } from '../look/fade'
import { paint } from '../look/paint'
import { nav, type Exits } from '../nav/nav'
import { place } from '../place/place'
import { discovered, learned } from './found'
import { input } from './input'
import { panel } from './panel'
import { rates } from './rates'
import { readout } from './readout'
import { SIDE, TOP } from './room'
import { total } from './total'

const SAVE = 5, AWAY = 0.5, REST = 1.2

export function stageScreen(stage: Stage, look: Look, fresh: boolean, exits: Exits, arriving = false) {
  const el = document.createElement('main'), hue = total(), field = document.createElement('div')
  const sky = back(look), tiles = board(stage, look), air = laps(stage), clock = () => performance.now() / 1000
  const news = fresh && stage.board === stage.reach ? found(stage) : undefined
  const side = panel(stage, !!news, () => {
    show()
    save(stage)
  })
  const read = readout(stage), first = tutorial(stage), speeds = rates(stage)
  const go = (then: () => void) => {
    if (el.inert) return
    fadeOut(el).then(() => {
      close()
      then()
    })
  }
  const corner = nav(() => go(exits.menu), () => go(exits.reset), () => go(exits.shop))
  let empty = fresh && !matchMedia('(prefers-reduced-motion: reduce)').matches ? place(stage, look) : null
  let box: Box, scale = 1, was = clock(), kept = was, told = -1, known = stage.known, done = Infinity, raf = 0
  el.className = 'stage'
  el.classList.toggle('first', first)
  el.classList.toggle('arriving', el.inert = arriving)
  field.className = 'field'
  paint(el, look)
  field.append(tiles.el)
  el.append(sky.el, hue.el, corner, field, side.el, air.el, side.tip, read.el, speeds.el, hue.label)
  if (empty) {
    field.after(empty.el)
    el.classList.add('placing')
  }
  document.body.append(el)
  if (!arriving) fadeIn(el)

  const show = () => {
    hue.set(told = stage.hue)
    reveal(stage)
    side.update()
  }
  const give = (e: Event) => {
    stage.hue += (e as CustomEvent<number>).detail
    show()
  }
  const finish = () => {
    stage.worth.fill(0)
    stage.on.fill(false)
  }
  const few = () => tiles.eye.few()
  const count = (i: number, hue: number, auto: boolean, kind: number) => {
    if (!auto || few()) air.count(i, hue, auto, kind)
  }
  const click = (i: number) => {
    if (press(stage, i)) air.blink(i, was, Math.min(1, 5 * stats(stage).lap))
    else if (!ready(stage, i)) air.blink(nearest(stage, i), was)
  }
  const follow = () => box = { ...tiles.eye.box, y: tiles.eye.box.y + TOP }
  const size = () => {
    const { w, h, scale: k } = fit(el)
    scale = k
    tiles.size(w - SIDE, h - TOP)
    follow()
    air.size(w, h, [0, TOP, w - SIDE, h - TOP])
    sky.size(w, h, [box.x, box.y, box.w, box.h])
    empty?.size(w, h, box)
  }
  const mouse = input(field, stage, tiles, () => scale, () => !!empty, click)
  const filled = () => {
    empty?.drop()
    empty?.el.remove()
    empty = null
    el.classList.remove('placing')
    if (news) discovered(el, news.name)
  }
  const frame = () => {
    const now = clock(), dt = now - was
    was = now
    if (el.classList.contains('arriving')) kept = now
    if (empty) {
      sky.draw(now)
      if (empty.over(now)) tiles.draw(now)
      if (empty.draw(now)) filled()
      return raf = requestAnimationFrame(frame)
    }
    step(stage, dt, dt > AWAY ? undefined : count)
    speeds.update(dt)
    sky.draw(now)
    tiles.draw(now)
    follow()
    mouse.aim()
    air.draw(now, box, mouse.hover, few())
    read.draw(mouse.over, box)
    if (stage.hue !== told) show()
    if (stage.known > known) learned(el, known = stage.known)
    if (first && done === Infinity && black(stage)) done = now + REST
    if (now > done) go(exits.shop)
    if (now - kept > SAVE * Math.ceil(stage.worth.length / 1e4)) {
      kept = now
      save(stage)
    }
    raf = requestAnimationFrame(frame)
  }
  const keep = () => {
    const now = clock()
    if (!empty) step(stage, now - was)
    was = now
    if (!el.classList.contains('arriving')) save(stage)
  }
  const close = () => {
    keep()
    cancelAnimationFrame(raf)
    removeEventListener('resize', size)
    removeEventListener('pagehide', keep)
    removeEventListener('hue', give)
    removeEventListener('finish', finish)
    empty?.drop()
    sky.drop()
    tiles.drop()
    air.drop()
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
  addEventListener('finish', finish)
  size()
  if (news && !empty) discovered(el, news.name)
  addEventListener('resize', size)
  show()
  frame()
  return close
}
