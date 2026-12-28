import { looks } from '../data/colors'
import { newStage, type Stage } from './rules/stage'
import { fromRgb } from './rules/worth'
import { saved } from './save/save'
import { frame } from '../ui/frame/frame'
import { snap } from '../ui/frame/snap'
import { fonts } from '../ui/look/font'
import { front } from '../ui/screens/front'
import { stageScreen } from '../ui/stage/stage'

const box = frame()

const play = (stage: Stage) => {
  box.replaceChildren()
  stageScreen(stage, looks.midnight, title)
}

const title = () => {
  const old = saved(), page = front(() => play(old?.worth.some(w => w) ? old : newStage(1, 1, [fromRgb(240, 79, 120)])))
  box.replaceChildren(page)
  snap(page)
}

fonts.then(title)
