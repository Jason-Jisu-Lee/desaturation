import { load } from '../../core/boards/boards'
import { press } from '../../core/rules/run'
import { enter, firstStage, newStage, type Kept } from '../../core/rules/stage'
import { looks } from '../../data/colors'
import { fonts } from '../../ui/look/font'
import { stageScreen } from '../../ui/stage/stage'

const BOARDS: Record<number, number> = { 1: 0, 5: 3, 25: 17, 75: 26, 125: 42, 250: 41 }, look = looks.ink, none: Kept = { reach: 0, pixels: 0, known: 2, perm: { direct: 0, double: 0, base: 0, spread: 1 } }

async function pick(side: number) {
  const s = await load(BOARDS[side], none), k = s.w / side
  return side === 1 ? firstStage() : k === 1 ? s : enter(newStage(side, side, Array.from({ length: side * side }, (_, i) => s.first[Math.floor(i / side) * k * s.w + i % side * k])), BOARDS[side], none)
}

export async function tryout() {
  let close = () => {}, side = 1
  const start = async () => {
    const s = await pick(side), all = s.worth.map(() => true)
    close()
    if (side > 1) {
      const big = side > 5
      Object.assign(s, { hue: 500, seen: ['speed', 'hue', 'auto', 'spread', 'sync', 'buffer', 'size', 'reach', 'count', 'loss', 'fade', 'bonus', 'bleach'], perm: { direct: +big, double: 0, base: 0, spread: 1 }, levels: { hue: 10, spread: big ? 40 : 10, speed: 2, auto: 1, sync: 0, buffer: 0, size: 0, reach: 0, count: 0, loss: 0, fade: 0, bonus: 0, bleach: 0 } })
      press(s, (all.length - 1) / 2 + (side % 2 ? 0 : side / 2) | 0)
    }
    close = stageScreen(s, look, true, exits)
  }
  const exits = { shop: start, menu: start, reset: start }
  await fonts
  addEventListener('message', ({ data }) => {
    side = data.tiles
    start()
  })
  parent.postMessage('ready', '*')
}
