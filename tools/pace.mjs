import { upgrades } from '../data/upgrades.ts'
import { buy, costOf, newStage, press, running, stats, step, topped } from '../core/rules/stage.ts'
import { fromRgb } from '../core/rules/worth.ts'

const DT = 1 / 30, FLY = 0.78, slack = +(process.argv[2] ?? 1.5)
const s = newStage(1, 1, [fromRgb(240, 79, 120)]), total = s.worth[0]
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
const say = (t, text) => console.log(clock(t).padStart(6), text.padEnd(18), `${Math.round(stats(s).rate)} a second`.padEnd(18), `${(100 - s.worth[0] / total * 100).toFixed(1)}% drained`)
const value = u => {
  const now = stats(s).rate
  s.levels[u.id]++
  const then = stats(s).rate
  s.levels[u.id]--
  return u.id === 'auto' ? 0.35 : then / now - 1
}

let t = 0, wait = 0, gap = 0, idle = 0
const fly = [], bought = []
let auto
while (s.worth[0] && t < 3600) {
  t += DT
  if (!running(s, 0) && (idle += DT) > 0.4) {
    press(s, 0)
    idle = 0
  }
  step(s, DT, (_, hue) => fly.push([t + FLY, hue]))
  while (fly[0]?.[0] <= t) s.hue += fly.shift()[1]
  if ((wait -= DT) > 0) continue
  const want = upgrades.filter(u => !topped(s, u)).sort((a, b) => value(b) / costOf(s, b) - value(a) / costOf(s, a))[0]
  if (want && buy(s, want.id)) {
    bought.push(t)
    if (want.id === 'auto') auto = t
    gap = Math.max(gap, t - (bought.at(-2) ?? 0))
    wait = slack
    if (s.levels[want.id] === 1 || s.levels[want.id] === want.top || want.id === 'beams' || want.id === 'hue' && s.levels.hue % 5 === 0) say(t, `${want.name} ${s.levels[want.id]}`)
  }
}
say(t, 'Black')
console.log(`${bought.length} buys, longest wait between two ${Math.round(gap)} seconds, first buy at ${clock(bought[0])}`)
console.log(`after Autorun: ${bought.filter(b => b > auto).length} buys in ${clock(t - auto)}`)
