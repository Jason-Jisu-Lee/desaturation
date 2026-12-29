import { looks } from '../../data/colors'
import { frame } from '../../ui/frame/frame'
import { snap } from '../../ui/frame/snap'
import { fadeIn, fadeOut } from '../../ui/look/fade'
import { fonts } from '../../ui/look/font'
import { opening } from '../../ui/opening/opening'
import { front } from '../../ui/screens/front'
import { stageScreen } from '../../ui/stage/stage'
import { blocks } from './blocks'
import { light } from './light'
import { reel } from './reel'
import { show } from './show'
import { smooth } from './smooth'

const DESIGNS = [null, smooth, reel, light, blocks], again = () => location.reload()

export async function titles() {
  await fonts
  const box = frame()
  let left = false
  const play = (n: number) => {
    const page = front(() => {
      left = true
      fadeOut(page).then(() => {
        box.replaceChildren()
        opening(looks.ink, stage => stageScreen(stage, looks.ink, true, { shop: again, menu: again, reset: again }, true))
      })
    }), design = DESIGNS[n]
    box.replaceChildren(page)
    snap(page)
    if (design) show(page, design)
    fadeIn(page)
  }
  addEventListener('message', ({ data }) => left ? again() : play(data.title))
  parent.postMessage('ready', '*')
}
