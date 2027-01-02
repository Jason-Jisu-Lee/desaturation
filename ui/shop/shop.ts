import '../stage/stage.css'
import './shop.css'
import { must } from '../../core/rules/shop'
import { black, type Stage } from '../../core/rules/stage'
import type { Part } from '../../data/upgrades'
import type { Look } from '../../data/colors'
import { back } from '../back/back'
import { fit } from '../frame/fit'
import { fadeIn, fadeOut } from '../look/fade'
import { paint } from '../look/paint'
import { nav } from '../nav/nav'
import { pixels, rack } from './part'
import { reel } from './reel'

export type Doors = { menu: () => void, reset: () => void, play: (board: number) => void, buy: (part: Part) => boolean }

export function shop(look: Look, stage: Stage, { menu, reset, play, buy }: Doors) {
  const el = document.createElement('main'), sky = back(look), purse = document.createElement('p')
  let raf = 0
  const close = async (then: () => void) => {
    if (el.inert) return
    await fadeOut(el)
    cancelAnimationFrame(raf)
    removeEventListener('resize', size)
    removeEventListener('dev', grids.draw)
    sky.drop()
    el.remove()
    then()
  }
  const shut = () => !!must(stage) && !document.documentElement.classList.contains('dev')
  const shelf = rack(stage, buy, () => {
    const was = grids.el.classList.contains('shut')
    count()
    grids.draw()
    if (was && !shut()) grids.el.animate({ filter: ['brightness(0.4)', 'brightness(1.6)', 'brightness(1)'] }, { duration: 700, easing: 'ease-in-out' })
  })
  const grids = reel(stage.reach, black(stage) ? stage.reach : stage.board, board => shut() ? shelf.nudge() : void close(() => play(board)), shut)
  const count = () => purse.textContent = pixels(stage.pixels)
  const size = () => {
    const { w, h } = fit(el)
    sky.size(w, h, [w / 2, h / 2, 0, 0])
  }
  const frame = () => {
    sky.draw(performance.now() / 1000)
    raf = requestAnimationFrame(frame)
  }
  el.className = 'stage shop'
  purse.className = 'hue'
  paint(el, look)
  count()
  el.append(sky.el, grids.el, shelf.el, purse, nav(() => close(menu), () => close(reset), () => close(menu)), shelf.tip)
  document.body.append(el)
  addEventListener('resize', size)
  addEventListener('dev', grids.draw)
  size()
  frame()
  fadeIn(el)
}
