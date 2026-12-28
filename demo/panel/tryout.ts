import { lapSound } from '../../audio/lap'
import { load } from '../../core/boards/boards'
import { GATHER, GROW } from '../../core/rules/stage'
import { looks } from '../../data/colors'
import { fonts } from '../../ui/look/font'
import { stageScreen } from '../../ui/stage/stage'

export async function tryout() {
  let close = () => {}, grid = 0
  const start = async () => {
    const s = await load(grid, 0), all = s.worth.map(() => true)
    close()
    Object.assign(s, { hue: 500, started: all, warm: all.map(() => GATHER + GROW), laps: all.map(() => Math.random()), moves: 0 })
    s.levels.auto = 1
    s.levels.hue = 20
    close = stageScreen(s, looks.midnight, true, start)
  }
  await fonts
  addEventListener('message', ({ data: { again, tiles, sound } }) => {
    lapSound.pick = sound
    if (!again) return
    grid = tiles
    start()
  })
  parent.postMessage('ready', '*')
}
