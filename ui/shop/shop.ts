import '../stage/stage.css'
import './shop.css'
import type { Stage } from '../../core/rules/stage'
import type { Look } from '../../data/colors'
import { back } from '../back/back'
import { fit } from '../frame/fit'
import { fadeIn, fadeOut } from '../look/fade'
import { paint } from '../look/paint'
import { nav } from '../nav/nav'
import { part } from './part'
import { reel } from './reel'

const SLOTS = 15

export type Doors = { menu: () => void, reset: () => void, play: (board: number) => void, buy: () => boolean }

export function shop(look: Look, stage: Stage, { menu, reset, play, buy }: Doors) {
  const el = document.createElement('main'), sky = back(look), purse = document.createElement('p'), shelf = document.createElement('section')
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
  const grids = reel(stage.reach, stage.board, board => close(() => play(board))), first = part(stage, buy, () => count())
  const count = () => purse.textContent = `${stage.pixels} pixel${stage.pixels === 1 ? '' : 's'}`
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
  shelf.className = 'shelf'
  shelf.innerHTML = '<div class="slot">?</div>'.repeat(SLOTS - 1)
  shelf.prepend(first.el)
  paint(el, look)
  count()
  el.append(sky.el, grids.el, shelf, purse, nav(() => close(menu), () => close(reset), () => close(menu)), first.tip)
  document.body.append(el)
  addEventListener('resize', size)
  addEventListener('dev', grids.draw)
  size()
  frame()
  fadeIn(el)
}
