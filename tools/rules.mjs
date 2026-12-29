import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { upgrades } from '../data/upgrades.ts'
import { buy, costOf, reveal, topped } from '../core/rules/buy.ts'
import { press, step } from '../core/rules/run.ts'
import { GATHER, accelerate, black, enter, firstStage, found, newStage, offered, settle, stats, tutorial } from '../core/rules/stage.ts'
import { nameOf } from '../core/rules/name.ts'
import { short } from '../core/rules/short.ts'
import { colorOf, fromRgb, toRgb, worthOf } from '../core/rules/worth.ts'

const one = color => newStage(1, 1, [color]), rich = s => Object.assign(s, { hue: 1e15 }), id = name => upgrades.find(u => u.id === name)
const run = (s, seconds, roll = () => 1) => {
  const hits = []
  for (let i = 0; i < Math.round(seconds * 60); i++) step(s, 1 / 60, (i, hue) => hits.push([i, hue]), roll)
  return hits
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
assert.ok(press(click, 0))
assert.equal(click.worth[0], before - 10)
assert.equal(click.hue, 10)
assert.ok(!press(click, 0))
assert.equal(run(click, 1.45).length, 0)
assert.ok(!press(click, 0))
run(click, 0.1)
click.levels.hue = 2
assert.ok(press(click, 0))
assert.equal(click.worth[0], before - 40)
assert.equal(run(click, 30).length, 0)

for (const u of upgrades) {
  const s = rich(one([245, 84, 63])), cost = costOf(s, u), was = stats(s)
  assert.ok(buy(s, u))
  assert.equal(s.hue, 1e15 - cost)
  assert.notDeepEqual(stats(s), was, u.name + ' does nothing')
  assert.ok(u.top === 1 || costOf(s, u) > cost)
  while (u.top && !topped(s, u)) assert.ok(rich(s) && buy(s, u))
  if (u.top) assert.ok(!buy(s, u))
  assert.ok(!buy(Object.assign(one([1, 1, 1]), { hue: cost - 1 }), u))
}
const full = level => stats(Object.assign(one([1, 1, 1]), { levels: { hue: 0, speed: level, auto: 0, spread: 0, sync: 0 } })).lap
assert.equal(full(0) / full(10), 2)

const auto = one([245, 84, 63])
press(auto, 0)
run(auto, 3)
assert.ok(!auto.on[0])
buy(rich(auto), id('auto'))
assert.ok(auto.on[0])
assert.equal(run(auto, 30.01).length, 20)

const first = firstStage()
assert.ok(tutorial(first))
assert.deepEqual(offered(first).map(u => u.id), ['hue', 'speed', 'auto'])
assert.ok(!reveal(rich(first)))
offered(first).forEach((u, i, list) => {
  assert.equal(first.seen, i + 1)
  assert.ok(buy(rich(first), u))
  const more = list[i + 1]
  assert.ok(!reveal(Object.assign(first, { hue: more ? more.cost / 2 - 1 : 1e15 })))
  if (more) assert.ok(reveal(Object.assign(first, { hue: more.cost / 2 })))
})
settle(first)
assert.equal(first.pixels, 0)
first.worth[0] = 0
settle(first)
settle(first)
assert.ok(black(first) && first.pixels === 1 && first.reach === 1 && !tutorial(first))
assert.ok(accelerate(first) && !accelerate(first))
assert.equal(first.pixels, 0)

const grid = (board, levels = {}, direct = false) => {
  const s = enter(newStage(3, 3, Array(9).fill([245, 84, 63])), board, { reach: board, pixels: 0, direct })
  Object.assign(s.levels, levels)
  return s
}
assert.deepEqual(offered(grid(1)).map(u => u.id), ['hue', 'spread', 'speed', 'auto'])
assert.deepEqual(offered(grid(2, {}, true)).map(u => u.id), ['hue', 'sync', 'spread', 'auto'])
assert.deepEqual([1, 2, 3].map(n => found(grid(n))?.id), ['spread', 'sync', undefined])
assert.deepEqual([1, 2, 3].map(n => grid(n).seen), [2, 2, 1])
assert.equal(stats(grid(1)).lap / stats(grid(1, {}, true)).lap, 5)

const third = grid(2, { hue: 1 }, true)
assert.ok(reveal(rich(third)) && third.seen === 3 && !reveal(third))

const alone = grid(1, { auto: 1 })
press(alone, 4)
run(alone, 30, () => 0)
assert.equal(alone.started.filter(Boolean).length, 1)
const sick = grid(1, { auto: 1, spread: 1 })
press(sick, 4)
run(sick, 1.6, () => 0)
assert.ok(sick.on[5] && sick.from[5] === 4 && sick.worth[5] === before)
run(sick, GATHER, () => 0)
assert.equal(sick.worth[5], before - 10)
run(sick, 60, () => 0)
assert.equal(sick.started.filter(Boolean).length, 9)
const wall = grid(1, { auto: 1, spread: 1 })
for (const i of [1, 3, 5, 7]) wall.worth[i] = 0
press(wall, 4)
run(wall, 60, () => 0)
assert.equal(wall.started.filter(Boolean).length, 1)

const loose = grid(2, { auto: 1 })
for (const i of [0, 4, 8]) {
  press(loose, i)
  run(loose, 0.4)
}
buy(rich(loose), id('sync'))
press(loose, 2)
const beats = []
for (let k = 0; k < 600; k++) {
  const now = []
  step(loose, 1 / 60, i => now.push(i))
  if (now.length) beats.push(now.length)
}
assert.ok(beats.length > 5 && beats.every(n => n === 4), beats.join())

const last = one([10, 0, 0])
last.levels.auto = 1
last.levels.hue = 0
press(last, 0)
assert.equal(last.worth[0], 0)
assert.equal(last.hue, 10)
assert.ok(!last.on[0] && !press(last, 0))

assert.equal(JSON.parse(readFileSync('assets/art/desaturation_grid_stages.json', 'utf8')).stages.length, 45)
console.log('rules ok,', names.size, 'color names, longest', [...names].sort((a, b) => b.length - a.length)[0])
