import { looks } from '../data/colors'
import { load } from './boards/boards'
import { black, firstStage, tutorial, untouched, type Stage } from './rules/stage'
import { saved, wipe } from './save/save'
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
      else browse()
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
    stageScreen(stage, look, untouched(stage), { shop: browse, menu: title, reset })
  }

  const browse = () => {
    const reach = last ? Math.max(last.reach, black(last) ? last.board + 1 : 0) : 0
    shop(look, reach, last?.board ?? 0, title, reset, async board => play(last?.board === board && !black(last) ? last : await load(board, reach)))
  }

  title()
}
