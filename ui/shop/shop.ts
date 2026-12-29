import '../stage/stage.css'
import './shop.css'
import type { Look } from '../../data/colors'
import { back } from '../back/back'
import { fit } from '../frame/fit'
import { fadeIn, fadeOut } from '../look/fade'
import { paint } from '../look/paint'
import { nav } from '../nav/nav'
import { reel } from './reel'

const SLOTS = 15

export function shop(look: Look, reach: number, at: number, menu: () => void, reset: () => void, play: (board: number) => void) {
  const el = document.createElement('main'), sky = back(look), shelf = document.createElement('section')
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
  const grids = reel(reach, at, board => close(() => play(board)))
  const size = () => {
    const { w, h } = fit(el)
    sky.size(w, h, [w / 2, h / 2, 0, 0])
  }
  const frame = () => {
    sky.draw(performance.now() / 1000)
    raf = requestAnimationFrame(frame)
  }
  el.className = 'stage shop'
  shelf.className = 'shelf'
  shelf.innerHTML = '<div class="slot">?</div>'.repeat(SLOTS)
  paint(el, look)
  el.append(sky.el, grids.el, shelf, nav(() => close(menu), () => close(reset), () => close(menu)))
  document.body.append(el)
  addEventListener('resize', size)
  addEventListener('dev', grids.draw)
  size()
  frame()
  fadeIn(el)
}
