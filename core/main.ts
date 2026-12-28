import { looks } from '../data/colors'
import { firstStage, type Stage } from './rules/stage'
import { saved } from './save/save'
import { frame } from '../ui/frame/frame'
import { snap } from '../ui/frame/snap'
import { fonts } from '../ui/look/font'
import { front } from '../ui/screens/front'
import { stageScreen } from '../ui/stage/stage'

const box = frame()
let last: Stage | null = null

const play = (stage: Stage) => {
  last = stage
  box.replaceChildren()
  stageScreen(stage, looks.midnight, title)
}

const title = () => {
  const old = last ?? saved(), page = front(() => play(old?.worth.some(w => w) ? old : firstStage()))
  box.replaceChildren(page)
  snap(page)
}

fonts.then(title)
