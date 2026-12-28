import { load } from '../../core/boards/boards'
import { GATHER, GROW, newStage } from '../../core/rules/stage'
import { looks } from '../../data/colors'
import { fonts } from '../../ui/look/font'
import { opening } from '../../ui/opening/opening'
import { rooms } from '../../ui/stage/room'
import { stageScreen } from '../../ui/stage/stage'

const BOARDS: Record<number, number> = { 1: 0, 5: 3, 25: 17, 75: 26, 125: 42, 250: 41 }, styles = [{ look: looks.midnight, room: rooms.side }, { look: looks.ink, room: rooms.dock }]

async function pick(side: number) {
  const s = await load(BOARDS[side], 0), k = s.w / side
  return k === 1 ? s : newStage(side, side, Array.from({ length: side * side }, (_, i) => s.first[Math.floor(i / side) * k * s.w + i % side * k]))
}

export async function tryout() {
  let close = () => {}, side = 1, style = styles[1]
  const start = async () => {
    const s = await pick(side), all = s.worth.map(() => true)
    close()
    if (side > 1) Object.assign(s, { hue: 500, started: all, warm: all.map(() => GATHER + GROW), laps: all.map(() => Math.random()), moves: 0, seen: 5, levels: { hue: 20, beam: 1, speed: 0, twice: 2, auto: 1 } })
    close = stageScreen(s, style.look, true, start, style.room)
  }
  await fonts
  addEventListener('message', ({ data: { tiles, opening: lights, look, again } }) => {
    style = styles[look]
    side = again === 'opening' ? 1 : tiles
    if (again !== 'opening' || !lights) return start()
    close()
    close = opening(style.look, style.room, (stage, from) => close = stageScreen(stage, style.look, false, start, style.room, from))
  })
  parent.postMessage('ready', '*')
}
