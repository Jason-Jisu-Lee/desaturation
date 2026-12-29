import { buy, costOf, reveal, topped } from '../core/rules/buy.ts'
import { press, ready, step } from '../core/rules/run.ts'
import { starters } from '../data/starters.ts'
import { enter, kept, newStage, offered, stats } from '../core/rules/stage.ts'

const DT = 1 / 30
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

export function pace(s, { slack = 1.5, late = 0.25, clicks = 3, say = () => {} } = {}) {
  const total = s.worth.reduce((a, b) => a + b), bought = [], idle = s.worth.map(() => 0)
  const income = () => {
    const { per, lap, rate, spread, count } = stats(s)
    return (per * Math.min(clicks, open / (lap + late)) + rate * Math.max(1, reach)) * (1 + spread * count * 3)
  }
  const value = u => {
    const now = income()
    s.levels[u.id]++
    const then = income()
    s.levels[u.id]--
    return u.id === 'sync' ? 0.05 : u.id === 'reach' ? 0.1 : u.id === 'auto' ? 9 : then / now - 1 + (offered(s).some(o => o.after?.[0] === u.id && s.levels[u.id] < o.after[1] && !s.seen.includes(o.id)) ? 1 : 0)
  }
  const tell = (t, text) => say(clock(t).padStart(6), text.padEnd(20), `${Math.round(income())} a second`.padEnd(18), `${(100 - s.worth.reduce((a, b) => a + b) / total * 100).toFixed(1)}% removed`)
  let t = 0, wait = 0, gap = 0, hand = 0, reach = 1, open = 1
  while (s.worth.some(Boolean) && t < 7200) {
    t += DT
    hand += DT
    let best = -1, weak = -1
    for (let i = 0; i < idle.length; i++) {
      idle[i] = s.on[i] || !ready(s, i) ? 0 : idle[i] + DT
      const need = s.started[i] ? s.far[i] : 1e9
      if (idle[i] >= late && need > weak) [best, weak] = [i, need]
    }
    if (best >= 0 && hand >= 1 / clicks) {
      press(s, best)
      hand = 0
    }
    step(s, DT)
    for (const u of reveal(s)) tell(t, `sees ${u.name}`)
    if ((wait -= DT) > 0) continue
    reach = s.worth.reduce((sum, w, i) => sum + (w && s.started[i] ? kept(s, i) ** 2 : 0), 0)
    open = Math.max(1, s.worth.filter((w, i) => w && s.started[i]).length)
    const want = offered(s).filter(u => s.seen.includes(u.id) && !topped(s, u)).sort((a, b) => value(b) / costOf(s, b) - value(a) / costOf(s, a))[0]
    if (!want || !buy(s, want)) continue
    gap = Math.max(gap, t - (bought.at(-1) ?? 0))
    bought.push(t)
    wait = slack
    const n = s.levels[want.id]
    if (n === 1 || topped(s, want) || want.id === 'hue' && n % 5 === 0) tell(t, `${want.name} ${n}`)
  }
  tell(t, 'Black')
  say(`${bought.length} buys, longest wait between two ${Math.round(gap)} seconds, first buy at ${clock(bought[0])}`)
  return { t, bought, gap }
}

const shop = [{}, { base: 1, spread: 1 }, { base: 2, spread: 1, direct: 1 }]

if (process.argv[1].endsWith('pace.mjs')) {
  let seen = []
  for (const [board, { name, w, h, colors }] of starters.entries()) {
    const fresh = newStage(w, h, colors), s = enter(fresh, board, { ...fresh, reach: board, seen, perm: { ...fresh.perm, ...shop[board] } })
    console.log('\n' + name)
    pace(s, { say: console.log })
    seen = s.seen
  }
}
