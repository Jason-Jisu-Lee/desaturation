import { looks } from '../../data/colors'
import { frame } from '../../ui/frame/frame'
import { snap } from '../../ui/frame/snap'
import { fadeIn, fadeOut } from '../../ui/look/fade'
import { fonts } from '../../ui/look/font'
import { opening } from '../../ui/opening/opening'
import { front } from '../../ui/screens/front'
import { arrive } from '../../ui/screens/arrive'
import { stageScreen } from '../../ui/stage/stage'

const DARK = [0, 0.1, 0.2], again = () => location.reload()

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
    })
    box.replaceChildren(page)
    snap(page)
    arrive(page, DARK[n])
    fadeIn(page)
  }
  addEventListener('message', ({ data }) => left ? again() : play(data.dark))
  parent.postMessage('ready', '*')
}
