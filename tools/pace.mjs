import { upgrades } from '../data/upgrades.ts'
import { buy, costOf, firstStage, press, reveal, running, stats, step, topped } from '../core/rules/stage.ts'

const DT = 1 / 30, FLY = 0.78, slack = +(process.argv[2] ?? 1.5), CLICKS = +(process.argv[3] ?? 4)
const s = firstStage(), total = s.worth[0]
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
const say = (t, text) => console.log(clock(t).padStart(6), text.padEnd(20), `${Math.round(income())} a second`.padEnd(18), `${(100 - s.worth[0] / total * 100).toFixed(1)}% drained`)
const value = u => {
  const now = income()
  s.levels[u.id]++
  const then = income()
  s.levels[u.id]--
  return u.id === 'auto' ? 0.35 : then / now - 1
}

const income = () => {
  const { gain, rate, beam, auto } = stats(s)
  return gain * (auto ? 0 : CLICKS) + (beam ? rate : 0)
}

let t = 0, wait = 0, gap = 0, idle = 0
const fly = [], bought = []
let auto
while (s.worth[0] && t < 3600) {
  t += DT
  if ((!s.levels.auto || !running(s, 0)) && (idle += DT) >= 1 / CLICKS) {
    fly.push([t + FLY, press(s, 0)])
    idle = 0
  }
  step(s, DT, (_, hue) => fly.push([t + FLY, hue]))
  while (fly[0]?.[0] <= t) s.hue += fly.shift()[1]
  if (reveal(s)) say(t, `sees ${upgrades[s.seen - 1].name}`)
  if ((wait -= DT) > 0) continue
  const want = upgrades.slice(0, s.seen).filter(u => !topped(s, u)).sort((a, b) => value(b) / costOf(s, b) - value(a) / costOf(s, a))[0]
  if (want && buy(s, want.id)) {
    bought.push(t)
    if (want.id === 'auto') auto = t
    gap = Math.max(gap, t - (bought.at(-2) ?? 0))
    wait = slack
    if (s.levels[want.id] === 1 || s.levels[want.id] === want.top || want.id === 'hue' && s.levels.hue % 50 === 0) say(t, `${want.name} ${s.levels[want.id]}`)
  }
}
say(t, 'Black')
console.log(`${bought.length} buys, longest wait between two ${Math.round(gap)} seconds, first buy at ${clock(bought[0])}`)
console.log(`after Autorun: ${bought.filter(b => b > auto).length} buys in ${clock(t - auto)}`)
