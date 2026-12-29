import { load } from '../../core/boards/boards'
import { press } from '../../core/rules/run'
import { enter, firstStage, newStage, type Kept } from '../../core/rules/stage'
import { sign } from '../../ui/board/sign'
import { looks } from '../../data/colors'
import { fonts } from '../../ui/look/font'
import { opening } from '../../ui/opening/opening'
import { stageScreen } from '../../ui/stage/stage'

const BOARDS: Record<number, number> = { 1: 0, 5: 3, 25: 17, 75: 26, 125: 42, 250: 41 }, look = looks.ink, none: Kept = { reach: 0, pixels: 0, known: 2, perm: { direct: 0, double: 0, limit: 0 } }

async function pick(side: number) {
  const s = await load(BOARDS[side], none), k = s.w / side
  return side === 1 ? firstStage() : k === 1 ? s : enter(newStage(side, side, Array.from({ length: side * side }, (_, i) => s.first[Math.floor(i / side) * k * s.w + i % side * k])), BOARDS[side], none)
}

export async function tryout() {
  let close = () => {}, side = 1
  const start = async (fresh = false) => {
    const s = await pick(side), all = s.worth.map(() => true)
    close()
    const big = side > 5
    if (side > 1 || !fresh) {
      Object.assign(s, { hue: 500, seen: side > 1 ? 5 : 3, perm: { direct: +big, double: 0, limit: 0 }, levels: { hue: 10, spread: big ? 40 : 10, speed: 2, auto: 1, sync: 0 } })
      press(s, (all.length - 1) / 2 + (side % 2 ? 0 : side / 2) | 0)
    }
    close = stageScreen(s, look, true, exits)
  }
  const exits = { shop: () => start(), menu: () => start(), reset: () => start() }
  await fonts
  addEventListener('message', ({ data: { tiles, opening: lights, sign: kind, again } }) => {
    sign.kind = kind
    if (again === 'sign') return
    side = again === 'opening' ? 1 : tiles
    if (again !== 'opening' || !lights) return start(again === 'opening')
    close()
    close = opening(look, (stage, from) => close = stageScreen(stage, look, false, exits, from))
  })
  parent.postMessage('ready', '*')
}
