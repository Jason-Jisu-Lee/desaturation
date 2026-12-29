import './rates.css'
import { short } from '../../core/rules/short'
import type { Stage } from '../../core/rules/stage'

const SPAN = 150, LEAST = 10, SHOWN = 0.5, NAMES = ['hue', 'saturation', 'lightness']

const past = new WeakMap<Stage, { time: number, list: number[][] }>()

export function rates(stage: Stage) {
  const el = document.createElement('div'), log = past.get(stage) ?? { time: 0, list: [[0, ...stage.gone]] }
  let next = 0, was = ''
  past.set(stage, log)
  el.className = 'rates'
  return {
    el,
    update(dt: number) {
      const { list } = log, now = log.time += dt
      if (now < next) return
      next = now + SHOWN
      list.push([now, ...stage.gone])
      while (list.length > 1 && list[1][0] <= now - SPAN) list.shift()
      const [from, ...old] = list[0], text = NAMES.map((name, k) => {
        if (!stage.gone[k] && stage.board < 3) return ''
        const rate = (stage.gone[k] - old[k]) / Math.max(LEAST, now - from) * 60
        return `<p>${rate < 10 ? +rate.toFixed(1) : short(Math.round(rate))} ${name}/min</p>`
      }).join('')
      if (text !== was) el.innerHTML = was = text
    },
  }
}
