import { looks } from '../data/colors'
import { load } from './boards/boards'
import { black, settle, tutorial, untouched, type Stage } from './rules/stage'
import { install } from './rules/shop'
import { save, saved, wipe } from './save/save'
import { frame } from '../ui/frame/frame'
import { snap } from '../ui/frame/snap'
import { fadeIn, fadeOut } from '../ui/look/fade'
import { fonts } from '../ui/look/font'
import { opening } from '../ui/opening/opening'
import { front } from '../ui/screens/front'
import { arrive } from '../ui/screens/arrive'
import { shop } from '../ui/shop/shop'
import { stageScreen } from '../ui/stage/stage'

const look = looks.ink

export async function begin(at?: string) {
  await fonts
  const box = frame()
  let last: Stage | null = saved()

  const title = () => {
    const page = front(() => fadeOut(page).then(() => {
      box.replaceChildren()
      if (!last) opening(look, stage => play(stage, true))
      else if (tutorial(last) && !black(last)) play(last)
      else browse(last)
    }))
    box.replaceChildren(page)
    snap(page)
    arrive(page)
    fadeIn(page)
  }

  const reset = () => {
    wipe()
    last = null
    title()
  }

  const play = (stage: Stage, arriving = false) => {
    last = stage
    stageScreen(stage, look, untouched(stage), { shop: () => browse(stage), menu: title, reset }, arriving)
  }

  const browse = (stage: Stage) => {
    settle(stage)
    save(stage)
    shop(look, stage, {
      menu: title,
      reset,
      play: async board => play(stage.board === board && !black(stage) ? stage : await load(board, stage)),
      buy(part) {
        const bought = install(stage, part)
        if (stage.perm.base) stage.levels.auto = 1
        save(stage)
        return bought
      },
    })
  }

  if (!at || !last) title()
  else if (at === 'shop') browse(last)
  else play(last)
}
