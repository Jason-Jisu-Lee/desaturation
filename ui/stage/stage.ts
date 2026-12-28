import './stage.css'
import type { Look } from '../../data/colors'
import { save } from '../../core/save/save'
import { press, running, stats, step, type Stage } from '../../core/rules/stage'
import { short } from '../../core/rules/short'
import { back } from '../back/back'
import { board, type Box } from '../board/board'
import { face } from '../board/face'
import { fit } from '../frame/fit'
import { laps } from '../lap/laps'
import { wake } from '../lap/wake'
import { panel } from './panel'
import { readout } from './readout'

const TOP = 88, SIDE = 440, SAVE = 5, AWAY = 0.5
const CROSS = `<svg viewBox="0 0 7 7" shape-rendering="crispEdges"><path d="${[0, 1, 2, 3, 4, 5, 6].map(k => `M${k} ${k}h1v1h-1zM${6 - k} ${k}h1v1h-1z`).join('')}"/></svg>`

export function stageScreen(stage: Stage, look: Look, leave: () => void) {
  const el = document.createElement('main'), hue = document.createElement('p'), corner = document.createElement('div'), field = document.createElement('div')
  const sky = back(look), tiles = board(stage, look), air = laps(look), clock = () => performance.now() / 1000
  const side = panel(stage, () => {
    show()
    save(stage, air.flying())
  })
  const read = readout(stage)
  let box: Box, scale = 1, over = -1, hover = -1, was = clock(), kept = was, raf = 0
  el.className = 'stage'
  hue.className = 'hue'
  corner.className = 'corner'
  field.className = 'field'
  corner.innerHTML = `<button class="leave" aria-label="Back">${CROSS}</button>`
  for (const k of ['bg', 'text', 'dim', 'off', 'line', 'accent'] as const) el.style.setProperty('--' + k, look[k])
  el.style.setProperty('--panel', look.bg + 'e0')
  field.append(tiles.el)
  el.append(sky.el, hue, corner, field, side.el, air.el, side.tip, read.el)
  document.body.append(el)

  const show = () => {
    hue.innerHTML = short(stage.hue).replace(/\d/g, '<i>$&</i>')
    side.update()
  }
  const size = () => {
    const { w, h, scale: k } = fit(el)
    scale = k
    box = { ...tiles.size(w - SIDE, h - TOP) }
    box.y += TOP
    air.el.width = w
    air.el.height = h
    sky.size(w, h, [box.x, box.y, box.w, box.h])
  }
  const point = (e: PointerEvent) => {
    const r = field.getBoundingClientRect(), i = over = tiles.hit((e.clientX - r.x) / scale, (e.clientY - r.y) / scale)
    hover = i >= 0 && stage.worth[i] && (stage.started[i] || stage.moves) ? i : -1
    field.style.cursor = hover < 0 ? '' : 'pointer'
  }
  const hit = (i: number) => {
    const now = clock(), asleep = !running(stage, i), { beams } = stats(stage)
    if (!press(stage, i)) return
    if (!asleep) return air.blink(i, now, '#000')
    tiles.wake(i, now)
    air.wake(i, now, Array.from({ length: beams }, (_, n) => (stage.laps[i] + n / beams) % 1))
  }
  wake.again = () => {
    stage.left.fill(0)
    hit(0)
  }
  field.onpointermove = point
  field.onpointerleave = () => over = hover = -1
  field.onpointerdown = e => {
    point(e)
    if (hover >= 0) hit(hover)
  }
  const frame = () => {
    const now = clock(), dt = now - was, away = dt > AWAY, { rate, beams, lap } = stats(stage)
    let paid = 0
    was = now
    step(stage, dt, (i, hue, twice) => {
      if (away) return paid += hue
      air.blink(i, now, '#fff', Math.min(1, 5 * lap / beams))
      if (twice) tiles.whiten(i, now)
      air.add(i, hue, now, face(stage, i, rate), box.cell)
    })
    if (hover >= 0 && !stage.worth[hover]) hover = -1
    sky.draw(now)
    tiles.draw(now)
    paid += air.draw(now, box, hover)
    read.draw(over, rate, box)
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
  const keep = () => save(stage, air.flying())
  corner.querySelector('button')!.onclick = () => {
    keep()
    cancelAnimationFrame(raf)
    removeEventListener('resize', size)
    removeEventListener('pagehide', keep)
    sky.drop()
    tiles.drop()
    el.remove()
    leave()
  }
  addEventListener('pagehide', keep)
  size()
  addEventListener('resize', size)
  show()
  frame()
}
