import { load } from '../../core/boards/boards'
import { newStage, press } from '../../core/rules/stage'
import { looks } from '../../data/colors'
import { fonts } from '../../ui/look/font'
import { opening } from '../../ui/opening/opening'
import { stageScreen } from '../../ui/stage/stage'

const BOARDS: Record<number, number> = { 1: 0, 5: 3, 25: 17, 75: 26, 125: 42, 250: 41 }, look = looks.ink

async function pick(side: number) {
  const s = await load(BOARDS[side], 0), k = s.w / side
  return k === 1 ? s : newStage(side, side, Array.from({ length: side * side }, (_, i) => s.first[Math.floor(i / side) * k * s.w + i % side * k]))
}

export async function tryout() {
  let close = () => {}, side = 1
  const start = async () => {
    const s = await pick(side), all = s.worth.map(() => true)
    close()
    if (side > 1) {
      const big = side > 5
      Object.assign(s, { hue: 500, seen: 6, levels: { hue: 20, beam: 1, spread: big ? 20 : 4, speed: big ? 30 : 0, twice: 2, auto: 1 } })
      press(s, (all.length - 1) / 2 + (side % 2 ? 0 : side / 2) | 0)
    }
    close = stageScreen(s, look, true, exits)
  }
  const exits = { shop: start, menu: start, reset: start }
  await fonts
  addEventListener('message', ({ data: { tiles, opening: lights, again } }) => {
    side = again === 'opening' ? 1 : tiles
    if (again !== 'opening' || !lights) return start()
    close()
    close = opening(look, (stage, from) => close = stageScreen(stage, look, false, exits, from))
  })
  parent.postMessage('ready', '*')
}
