import './level.css'
import { lapSound } from '../../audio/lap'
import { load } from '../../core/boards/boards'
import { GATHER, GROW, newStage } from '../../core/rules/stage'
import { looks } from '../../data/colors'
import { fonts } from '../../ui/look/font'
import { stageScreen } from '../../ui/stage/stage'

const BOARDS: Record<number, number> = { 1: 0, 5: 3, 25: 17, 75: 26, 125: 42, 250: 41 }, look = looks.midnight

async function pick(side: number) {
  const s = await load(BOARDS[side], 0), k = s.w / side
  return k === 1 ? s : newStage(side, side, Array.from({ length: side * side }, (_, i) => s.first[Math.floor(i / side) * k * s.w + i % side * k]))
}

export async function tryout() {
  let close = () => {}, side = 1
  const start = async () => {
    const s = await pick(side), all = s.worth.map(() => true)
    close()
    Object.assign(s, { hue: 500, started: all, warm: all.map(() => GATHER + GROW), laps: all.map(() => Math.random()), moves: 0, seen: 4 })
    s.levels = { hue: 20, speed: 6, twice: 2, auto: 1 }
    close = stageScreen(s, look, true, start)
  }
  await fonts
  addEventListener('message', ({ data: { tiles, sound, level, again } }) => {
    side = tiles
    lapSound.pick = sound
    document.documentElement.classList.remove('level1', 'level2', 'level3')
    if (level) document.documentElement.classList.add('level' + level)
    if (again) start()
  })
  parent.postMessage('ready', '*')
}
