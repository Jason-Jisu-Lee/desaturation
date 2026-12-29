import '../buttons/big.css'
import { load } from '../../core/boards/boards'
import { press } from '../../core/rules/run'
import { enter, newStage, type Kept } from '../../core/rules/stage'
import { looks } from '../../data/colors'
import { upgrades } from '../../data/upgrades'
import { fonts } from '../../ui/look/font'
import { stageScreen } from '../../ui/stage/stage'
import { choose } from '../loss/choice'

const BOARDS: Record<number, number> = { 1: 0, 3: 1, 5: 3, 25: 17, 75: 26, 125: 42, 250: 41 }, look = looks.ink
const none: Kept = { reach: 1, pixels: 0, known: 2, seen: upgrades.map(u => u.id), perm: { direct: 0, double: 0, base: 0, spread: 1 } }
const MID = { hue: 5, speed: 14, auto: 1, loss: 12, buffer: 6, size: 2, fade: 3, bonus: 3, bleach: 1, spread: 10, reach: 3, count: 1, sync: 0 }, BIG = { ...MID, speed: 2, loss: 6, bleach: 0, spread: 40 }

async function pick(side: number) {
  if (side === 1) return enter(newStage(1, 1, [[255, 82, 45]]), 0, none)
  const s = await load(BOARDS[side], none), k = s.w / side
  return k === 1 ? s : enter(newStage(side, side, Array.from({ length: side * side }, (_, i) => s.first[Math.floor(i / side) * k * s.w + i % side * k])), BOARDS[side], none)
}

export async function tryout() {
  let close: (() => void) | undefined, side = 1
  const start = async () => {
    const s = await pick(side), big = side > 5
    close?.()
    Object.assign(s, { hue: 500, levels: { ...(big ? BIG : MID), ...(side > 1 && !big && { speed: 8 }) }, seen: none.seen.filter(id => side !== 3 || id !== 'sync'), perm: { ...none.perm, direct: +big } })
    press(s, (s.worth.length - 1) / 2 + (side % 2 ? 0 : side / 2) | 0)
    s.started = s.worth.map(w => w > 0)
    s.ticks = s.worth.map(() => Math.random())
    close = stageScreen(s, look, false, exits)
  }
  const exits = { shop: start, menu: start, reset: start }
  await fonts
  addEventListener('message', ({ data }) => {
    choose(data.loss)
    document.documentElement.classList.toggle('big', data.panel === 1)
    if (close && data.key !== 'tiles') return
    side = data.tiles
    start()
  })
  parent.postMessage('ready', '*')
}
