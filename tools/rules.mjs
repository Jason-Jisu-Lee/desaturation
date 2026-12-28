import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { upgrades } from '../data/upgrades.ts'
import { GATHER, RUN, buy, costOf, newStage, offered, press, reveal, running, stats, step, topped } from '../core/rules/stage.ts'
import { nameOf } from '../core/rules/name.ts'
import { short } from '../core/rules/short.ts'
import { colorOf, fromRgb, toRgb, worthOf } from '../core/rules/worth.ts'

const one = color => newStage(1, 1, [color]), rich = s => Object.assign(s, { hue: 1e15 })
const run = (s, seconds, roll = () => 1) => {
  const laps = []
  for (let i = 0; i < seconds * 60; i++) step(s, 1 / 60, (_, hue, twice) => laps.push([hue, twice]), undefined, roll)
  return laps
}

assert.equal(worthOf([255, 100, 100]), 100 * 25856 + 100 * 256 + 255)
assert.deepEqual(colorOf(worthOf([0, 40, 50]) - 1), [255, 39, 50])
assert.deepEqual(colorOf(worthOf([0, 0, 50]) - 1), [255, 100, 49])
assert.deepEqual(colorOf(0), [0, 0, 0])
for (const w of [0, 1, 255, 256, 25855, 25856, 1650677]) assert.equal(worthOf(colorOf(w)), w)
assert.deepEqual(toRgb([0, 0, 0]), [0, 0, 0])
for (const c of [[240, 79, 120], [24, 23, 47], [255, 255, 255], [48, 225, 185]]) toRgb(fromRgb(...c)).forEach((v, i) => assert.ok(Math.abs(v - c[i]) < 5, `${c} came back as ${toRgb(fromRgb(...c))}`))

for (const [n, text] of [[0, '0'], [9999, '9999'], [10000, '10k'], [10190, '10.1k'], [100600, '100k'], [999999, '999k'], [1e6, '1M'], [1500000, '1.5M'], [1e9, '1B'], [5e17, '500Q']]) assert.equal(short(n), text)

const names = new Set()
for (let h = 0; h < 256; h++) for (let s = 0; s <= 100; s++) for (let l = 0; l <= 100; l++) names.add(nameOf([h, s, l]))
assert.ok(![...names].some(n => /undefined|  /.test(n)))
assert.equal(nameOf([0, 0, 0]), 'Black')
assert.equal(nameOf([245, 84, 63]), 'Rich pink')

const click = one([245, 84, 63]), before = click.worth[0]
assert.equal(press(click, 0), 1)
click.levels.hue = 4
assert.equal(press(click, 0), 5)
assert.equal(click.worth[0], before - 6)
assert.equal(run(click, 10).length, 0)

const slow = one([245, 84, 63])
slow.levels.beam = 1
assert.equal(run(slow, 10).length, 0)
assert.ok(press(slow, 0))
assert.equal(run(slow, RUN + 5).length, 4)
assert.ok(!running(slow, 0))
assert.ok(Math.abs(slow.laps[0] - RUN / 1.5) < 1e-6)
press(slow, 0)
const held = slow.laps[0]
run(slow, GATHER - 0.05)
assert.equal(slow.laps[0], held)
const early = run(slow, 0.1).length
assert.ok(slow.laps[0] > held)
assert.equal(early + run(slow, RUN + 5).length, 5)
assert.ok(Math.abs(slow.laps[0] - RUN * 2 / 1.5) < 1e-6)

for (const u of upgrades) {
  const s = rich(one([245, 84, 63])), cost = costOf(s, u), was = stats(s)
  assert.ok(buy(s, u.id))
  assert.equal(s.hue, 1e15 - cost)
  assert.notDeepEqual(stats(s), was, u.name + ' does nothing')
  assert.ok(u.top === 1 || costOf(s, u) >= cost)
  while (u.top && !topped(s, u)) assert.ok(rich(s) && buy(s, u.id))
  if (u.top) assert.ok(!buy(s, u.id))
  assert.ok(!buy(Object.assign(one([1, 1, 1]), { hue: cost - 1 }), u.id))
}

const count = (levels, seconds = 6, roll) => {
  const s = one([245, 84, 63])
  Object.assign(s.levels, { beam: 1, auto: 1, ...levels })
  press(s, 0)
  return run(s, seconds + GATHER + 0.01, roll)
}
assert.equal(count({}, 30).length, 20)
assert.equal(count({ speed: 5 }).length, Math.floor(4 * 1.5 + 0.03))

const fresh = one([245, 84, 63])
assert.ok(!reveal(rich(fresh)))
assert.ok(!offered(fresh).some(u => u.id === 'spread'))
offered(fresh).forEach((u, i, list) => {
  assert.equal(fresh.seen, i + 1)
  assert.ok(rich(fresh) && buy(fresh, u.id))
  const next = list[i + 1]
  assert.ok(!reveal(Object.assign(fresh, { hue: next ? next.cost / 2 - 1 : 1e15 })))
  if (next) assert.ok(reveal(Object.assign(fresh, { hue: next.cost / 2 })))
})
assert.equal(count({ hue: 3 })[0][0], 4)
assert.deepEqual(count({ hue: 3, twice: 1 }, 6, () => 0)[0], [8, true])

const grid = (levels = {}) => {
  const s = newStage(3, 3, Array(9).fill([245, 84, 63]))
  Object.assign(s.levels, { beam: 1, ...levels })
  press(s, 4)
  return s
}
const started = s => s.started.filter(Boolean).length
const alone = grid({ auto: 1 })
press(alone, 0)
run(alone, 30, () => 0)
assert.equal(started(alone), 1)
alone.worth[4] = 0
press(alone, 0)
assert.ok(running(alone, 0))
const sick = grid({ auto: 1, spread: 1 })
run(sick, GATHER + 1.6, () => 0)
assert.equal(started(sick), 2)
assert.equal(sick.from[5], 4)
run(sick, 60, () => 0)
assert.equal(started(sick), 9)
const gap = grid({ auto: 1, spread: 1 })
for (const i of [1, 3, 7]) gap.worth[i] = 0
gap.worth[5] = 0
run(gap, 60, () => 0)
assert.equal(started(gap), 1)

const last = one([10, 0, 0])
Object.assign(last.levels, { beam: 1, auto: 1, hue: 3 })
assert.equal(press(last, 0), 4)
assert.equal(run(last, 30).reduce((sum, [hue]) => sum + hue, 0), 6)
assert.equal(last.worth[0], 0)
assert.ok(!press(last, 0))

assert.equal(JSON.parse(readFileSync('assets/art/desaturation_grid_stages.json', 'utf8')).stages.length, 45)
console.log('rules ok,', names.size, 'color names, longest', [...names].sort((a, b) => b.length - a.length)[0])
