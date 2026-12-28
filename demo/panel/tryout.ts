import { load } from '../../core/boards/boards'
import { GATHER, GROW } from '../../core/rules/stage'
import { looks } from '../../data/colors'
import { fonts } from '../../ui/look/font'
import { stageScreen } from '../../ui/stage/stage'

const GRIDS = [0, 1, 3, 29], look = looks.midnight

export async function tryout() {
  let close = () => {}, grid = 0
  const start = async () => {
    const s = await load(GRIDS[grid], 0), all = s.worth.map(() => true)
    close()
    Object.assign(s, { hue: 500, started: all, warm: all.map(() => GATHER + GROW), laps: all.map(() => Math.random()), moves: 0 })
    s.levels.auto = 1
    s.levels.hue = 20
    close = stageScreen(s, look, true, start)
  }
  await fonts
  addEventListener('message', ({ data: { again, tiles, ...more } }) => {
    Object.assign(look, more)
    if (!again) return
    grid = tiles
    start()
  })
  parent.postMessage('ready', '*')
}
