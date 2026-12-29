import { looks } from '../data/colors'
import { load } from './boards/boards'
import { black, firstStage, settle, tutorial, untouched, type Stage } from './rules/stage'
import { install } from './rules/shop'
import { save, saved, wipe } from './save/save'
import { frame } from '../ui/frame/frame'
import { snap } from '../ui/frame/snap'
import { fadeIn, fadeOut } from '../ui/look/fade'
import { fonts } from '../ui/look/font'
import { front } from '../ui/screens/front'
import { shop } from '../ui/shop/shop'
import { stageScreen } from '../ui/stage/stage'

const look = looks.ink

export async function begin() {
  await fonts
  const box = frame()
  let last: Stage | null = saved()

  const title = () => {
    const page = front(() => fadeOut(page).then(() => {
      box.replaceChildren()
      if (!last || tutorial(last) && !black(last)) play(last ?? firstStage())
      else browse(last)
    }))
    box.replaceChildren(page)
    snap(page)
    fadeIn(page)
  }

  const reset = () => {
    wipe()
    last = null
    title()
  }

  const play = (stage: Stage) => {
    last = stage
    stageScreen(stage, look, untouched(stage), { shop: () => browse(stage), menu: title, reset })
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
        save(stage)
        return bought
      },
    })
  }

  title()
}
