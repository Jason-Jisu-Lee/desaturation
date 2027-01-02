import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parts, upgrades } from '../data/upgrades.ts'
import { buy, costOf, deal, reveal, topped } from '../core/rules/buy.ts'
import { align, hit, nearest, press, ready, step } from '../core/rules/run.ts'
import { full, install, must, onSale, priceOf } from '../core/rules/shop.ts'
import { GATHER, black, effectOf, enter, firstStage, found, kept, newStage, offered, settle, shade, stats, tutorial } from '../core/rules/stage.ts'
import { starters } from '../data/starters.ts'
import { short } from '../core/rules/short.ts'
import { colorOf, fromRgb, toRgb, worthOf } from '../core/rules/worth.ts'

const one = color => Object.assign(newStage(1, 1, [color]), { known: 2 }), rich = s => Object.assign(s, { hue: 1e15 }), id = name => upgrades.find(u => u.id === name)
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

for (const [n, text] of [[0, '0'], [9999, '9999'], [10000, '10k'], [10190, '10.1k'], [100600, '100k'], [999999, '999k'], [1e6, '1M'], [1500000, '1.5M'], [1e9, '1B'], [5e17, '500Q'], [1.957e25, '1.9e25']]) assert.equal(short(n), text)

const click = one([245, 84, 63]), before = click.worth[0]
assert.ok(press(click, 0))
assert.equal(click.worth[0], before)
assert.ok(!press(click, 0))
assert.equal(run(click, 1.95).length, 0)
assert.equal(click.hue, 0)
assert.ok(!press(click, 0))
run(click, 0.1)
click.levels.hue = 2
assert.ok(press(click, 0))
assert.equal(click.worth[0], before - 1)
assert.equal(run(click, 30).length, 1)
assert.equal(click.worth[0], before - 4)

for (const u of upgrades) {
  const s = rich(one([245, 84, 63])), cost = costOf(s, u)
  s.levels.buffer = u.id === 'bleach' ? 1 : 0
  const look = () => [stats(s), kept(s, 0)]
  s.perm.spread = s.far[0] = 1
  const was = look()
  assert.ok(buy(s, u))
  assert.equal(s.hue, 1e15 - cost)
  assert.notDeepEqual(look(), was, u.name + ' does nothing')
  assert.ok(u.top === 1 || costOf(s, u) > cost)
  while (u.top && !topped(s, u)) assert.ok(rich(s) && buy(s, u))
  if (u.top) assert.ok(!buy(s, u))
  assert.ok(!buy(Object.assign(one([1, 1, 1]), { hue: cost - 1 }), u))
}
const bulk = (hue, name, amount, level = 0) => {
  const s = Object.assign(one([1, 1, 1]), { hue })
  s.levels[name] = level
  const { n, cost } = deal(s, id(name), amount), done = buy(s, id(name), amount)
  return [done, n, cost, s.levels[name], s.hue]
}
assert.deepEqual(bulk(100, 'speed', 5), [true, 5, 46, 5, 54])
assert.deepEqual(bulk(45, 'speed', 5), [false, 5, 46, 0, 45])
assert.deepEqual(bulk(45, 'speed', Infinity), [true, 4, 25, 4, 20])
assert.deepEqual(bulk(1, 'speed', Infinity), [false, 1, 2, 0, 1])
assert.deepEqual(bulk(1e15, 'size', 100, 5).slice(0, 2), [true, 3])
assert.equal(bulk(1e15, 'size', Infinity)[3], 8)
assert.deepEqual(bulk(1e15, 'size', 10, 8).slice(0, 1), [false])
for (const u of upgrades) for (const amount of [5, 10, 100, Infinity]) {
  const s = Object.assign(one([1, 1, 1]), { hue: 1e9 }), step = Object.assign(one([1, 1, 1]), { hue: 1e9 }), { n } = deal(s, u, amount)
  if (!buy(s, u, amount)) continue
  for (let k = 0; k < n; k++) assert.ok(buy(step, u))
  assert.deepEqual([s.hue, s.levels[u.id]], [step.hue, step.levels[u.id]])
  if (amount === Infinity) assert.ok(!buy(step, u))
}
const lapAt = level => {
  const s = one([1, 1, 1])
  s.levels.speed = level
  return stats(s).lap
}
assert.deepEqual([0, 1, 2, 10].map(lapAt), [2, 200 / 120, 200 / 144, 200 / 619])
const growth = name => costOf(Object.assign(one([1, 1, 1]), { levels: { [name]: 1 } }), { ...id(name), cost: 1000 }) / 1000
assert.deepEqual(['buffer', 'size'].map(growth), [2.25, 2.35])
assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => costOf({ levels: { speed: n } }, id('speed'))), [2, 4, 7, 12, 21, 37, 66, 117, 209, 356])
assert.deepEqual([0, 1, 2, 3, 20].map(n => effectOf({ levels: { loss: n }, perm: { base: 0 } }, 'loss')), [0, 1, 1.2, 1.4, 4.8])
assert.equal(id('loss').top, 20)
for (const [name, from, to] of [['fade', 20, 100], ['bleach', 10, 100]]) assert.deepEqual([0, 1, id(name).top].map(n => effectOf({ levels: { [name]: n }, perm: { base: 0 } }, name)), [0, from, to])
assert.equal(growth('fade'), 2.5)
assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(n => costOf({ levels: { hue: n } }, id('hue'))), [5, 11, 26, 64, 155, 385, 858, 1801])
assert.deepEqual(['auto', 'buffer', 'size'].map(n => id(n).cost), [20, 150, 175])
const faded = (levels, color = [245, 50, 63], roll = () => 1) => {
  const s = one(color), told = []
  Object.assign(s.levels, { hue: 9, ...levels })
  hit(s, 0, (i, hue, own, kind) => told.push([hue, kind]), stats(s), 1, roll)
  return [told, s.hue, colorOf(s.worth[0])]
}
assert.deepEqual(faded({ fade: 9 }), [[[15, 0]], 15, [230, 50, 63]])
assert.deepEqual(faded({ loss: 1 }, undefined, () => 0), [[[10, 0], [256, 2]], 266, [235, 49, 63]])
assert.deepEqual(faded({ loss: 1 }), [[[10, 0]], 10, [235, 50, 63]])
const bleached = (runs, roll) => {
  const s = one([245, 50, 63]), told = []
  Object.assign(s.levels, { hue: 9, buffer: 1, bleach: 1 })
  s.runs[0] = runs
  hit(s, 0, (i, hue, own, kind) => told.push([hue, kind]), stats(s), 1, () => roll)
  return told
}
assert.deepEqual([[19, 0.09], [19, 0.1], [18, 0]].map(([runs, roll]) => bleached(runs, roll)), [[[20, 1], [256, 2]], [[20, 1]], [[10, 0]]])
assert.ok(!id('hue').top && !id('speed').top)
const buffered = (buffer, size, direct = 0) => {
  const s = one([245, 84, 63]), hues = []
  Object.assign(s.levels, { auto: 1, hue: 9, buffer, size })
  s.perm.direct = direct
  s.started[0] = true
  for (let k = 0; k < 90 * 60; k++) step(s, 1 / 60, (i, hue, own, full) => hues.push(hue) && assert.equal(full, +(hue > 10)), () => 1)
  return hues
}
for (const [buffer, size, every, hue] of [[1, 0, 20, 20], [2, 0, 19, 20], [16, 0, 5, 20], [16, 8, 5, 100]]) buffered(buffer, size).forEach((n, k) => assert.equal(n, (k + 1) % every ? 10 : hue))
const batch = one([245, 84, 63]), single = one([245, 84, 63])
for (const s of [batch, single]) Object.assign(s.levels, { auto: 1, hue: 9, speed: 30, buffer: 7, size: 3 }) && (s.started[0] = true)
for (let k = 0; k < 600; k++) {
  step(batch, 1 / 60, undefined, () => 1)
  step(single, 1 / 60, () => {}, () => 1)
}
assert.equal(batch.hue, single.hue)

const auto = one([245, 84, 63])
press(auto, 0)
run(auto, 3)
assert.equal(run(auto, 30).length, 0)
buy(rich(auto), id('auto'))
assert.ok(!auto.on[0] && auto.started[0])
assert.equal(run(auto, 30.01).length, 15)
const both = one([245, 84, 63]), kinds = []
both.levels.auto = 1
assert.equal(run(both, 10).length, 0)
press(both, 0)
assert.ok(both.on[0] && !press(both, 0))
for (let k = 0; k < 126; k++) step(both, 1 / 60, (i, hue, own) => kinds.push(own))
assert.deepEqual(kinds, [false, true])
assert.ok(!both.on[0] && press(both, 0))

const first = firstStage()
assert.ok(tutorial(first))
assert.deepEqual(offered(first).map(u => u.id), ['speed', 'hue', 'auto'])
first.board = 1
assert.deepEqual([offered(first).map(u => u.id), found(first)], [['speed', 'hue', 'auto', 'buffer', 'size', 'loss', 'fade', 'bleach'], undefined])
first.board = 3
assert.deepEqual(offered(first).map(u => u.id), ['speed', 'hue', 'auto', 'buffer', 'size', 'loss', 'fade', 'bleach'])
for (const [name, seen] of [['speed', 1], ['speed', 2], ['hue', 2], ['hue', 3], ['auto', 3], ['hue', 3], ['speed', 3], ['speed', 3], ['speed', 4], ['buffer', 5]]) {
  assert.ok(buy(rich(first), id(name)))
  reveal(first)
  assert.ok(!reveal(first).length)
  assert.equal(first.seen.length, seen, name)
}
first.gone[1] = 1
assert.deepEqual(reveal(first).map(u => u.id), ['loss'])
for (const [name, more] of [['loss', []], ['loss', ['fade']], ['fade', []], ['fade', []], ['buffer', []], ['buffer', []], ['buffer', []], ['buffer', ['bleach']]]) {
  assert.ok(buy(rich(first), id(name)))
  assert.deepEqual(reveal(first).map(u => u.id), more, name)
}
first.board = 0
settle(first)
assert.equal(first.pixels, 0)
first.worth[0] = 0
settle(first)
settle(first)
assert.ok(black(first) && first.pixels === 2 && first.reach === 1 && !tutorial(first))
const [base, spread, direct, double] = parts
assert.deepEqual([onSale(first), must(first)], [[base], base])
assert.ok(!install(first, spread) && install(first, base) && first.pixels === 0 && !must(first) && !install(first, spread))
assert.deepEqual(onSale(first), [base, spread])
Object.assign(first, { reach: 2, pixels: 4 })
assert.ok(must(first) === spread && !install(first, base) && !install(first, direct) && install(first, spread) && !install(first, spread))
assert.ok(!must(first) && first.pixels === 2 && stats(first).gain === 2 * (1 + first.levels.hue))
assert.deepEqual(onSale(first), [base, spread, direct])
first.pixels = 1
assert.ok(!install(first, double) && install(first, direct) && !install(first, direct))
assert.deepEqual(onSale(first), parts)
assert.deepEqual([0, 1, 2, 3, 4].map(n => priceOf({ perm: { base: n } }, base)), [2, 4, 10, 21, 47])
first.pixels = 1e9
while (!full(first, double)) {
  const cost = priceOf(first, double), had = first.pixels
  assert.ok(install(first, double))
  assert.equal(first.pixels, had - cost)
}
assert.ok(!install(first, double))
assert.equal(stats(first).double, 0.5)
const student = newStage(1, 1, [[255, 70, 35]]), seen = []
student.levels.auto = 1
student.levels.hue = 199
press(student, 0)
for (let k = 0; k < 4e4 && student.known < 2; k++) {
  const was = student.known
  step(student, 1 / 60)
  if (student.known > was) seen.push(colorOf(student.worth[0]))
}
assert.deepEqual(seen, [[0, 70, 35], [0, 0, 35]])

const sum = (levels, double, seconds) => {
  const s = one([245, 84, 63])
  Object.assign(s.levels, { auto: 1, ...levels })
  s.perm.double = double
  press(s, 0)
  run(s, seconds, Math.random)
  return s.hue
}
assert.ok(Math.abs(sum({ speed: 24 }, 0, 10) - 10 / lapAt(24)) < 3)
assert.ok(Math.abs(sum({ speed: 30 }, 10, 10) / 15 * lapAt(30) - 1) < 0.08)
assert.ok(Math.abs(sum({ speed: 45 }, 10, 5) / 7.5 * lapAt(45) - 1) < 0.03)

const grid = (board, levels = {}, direct = false, seen = []) => {
  const s = enter(newStage(3, 3, Array(9).fill([245, 84, 63])), board, { reach: board, pixels: 0, known: 2, seen, perm: { direct: +direct, double: 0, base: 0, spread: 1 } })
  Object.assign(s.levels, levels)
  s.worth = s.first.map(worthOf)
  return s
}
assert.deepEqual(offered(grid(2)).map(u => u.id), ['speed', 'spread', 'hue', 'auto', 'buffer', 'size', 'loss', 'fade', 'bleach', 'reach', 'count'])
assert.deepEqual(offered(grid(3, {}, true)).map(u => u.id), ['speed', 'sync', 'hue', 'auto', 'buffer', 'size', 'loss', 'fade', 'bleach', 'spread', 'reach', 'count'])
assert.deepEqual([1, 2, 3, 4].map(n => found(grid(n))?.id), [undefined, 'spread', 'sync', undefined])
assert.deepEqual([1, 2, 3, 4].map(n => grid(n).seen.length), [1, 2, 2, 1])
const olds = ['speed', 'hue', 'auto', 'loss']
assert.deepEqual(grid(2, {}, false, olds).seen, ['speed', 'spread', 'hue', 'auto', 'loss'])
assert.deepEqual(grid(3, {}, false, [...olds, 'spread']).seen, ['speed', 'sync', 'hue', 'auto', 'loss', 'spread'])
assert.deepEqual(grid(4, {}, false, ['speed', 'sync', 'hue']).seen, ['speed', 'sync', 'hue'])
const again = enter(grid(2), 2, Object.assign(grid(3, { hue: 4 }, false, [...olds, 'spread']), { hue: 50 }))
assert.deepEqual([again.levels.hue, again.hue, again.seen], [0, 0, ['speed', 'spread', 'sync', 'hue', 'auto', 'loss']])
assert.ok(offered(again).some(u => u.id === 'sync') && !offered(grid(2)).some(u => u.id === 'sync'))
const small = enter(firstStage(), 0, again)
assert.deepEqual(offered(small).map(u => u.id), ['speed', 'hue', 'auto'])
assert.deepEqual(small.seen, ['speed', 'spread', 'sync', 'hue', 'auto', 'loss'])
assert.equal(Math.round(stats(grid(1)).lap / stats(grid(1, {}, true)).lap), 5)

const third = grid(2, { speed: 2 }, true)
assert.ok(reveal(rich(third)).length === 1 && third.seen.length === 3 && !reveal(third).length)

const alone = grid(1, { auto: 1 })
alone.perm.spread = 0
press(alone, 4)
run(alone, 30, () => 0)
assert.equal(alone.started.filter(Boolean).length, 1)
const sick = grid(1, { auto: 1, spread: 1 })
press(sick, 4)
run(sick, 2.1, () => 0)
assert.ok(sick.started[5] && !sick.on[5] && sick.worth[5] === before)
const hand = grid(1, { spread: 1 })
press(hand, 4)
run(hand, 2.1, () => 0)
assert.ok(stats(hand).beam && hand.on[5] && hand.from[5] === 4 && hand.worth[5] === before)
run(hand, GATHER, () => 0)
assert.equal(hand.worth[5], before)
run(hand, 2, () => 0)
assert.equal(hand.worth[5], before)
run(hand, 0.55, () => 0)
assert.equal(hand.worth[5], before - 1)
for (const auto of [0, 1]) {
  const s = grid(1, { auto, spread: 1 })
  assert.ok(s.worth.every((_, i) => ready(s, i)) && press(s, 0))
  assert.deepEqual(s.worth.map((_, i) => ready(s, i)), s.worth.map((_, i) => !i))
  assert.ok(!press(s, 8) && !s.started[8] && nearest(s, 8) === 0)
  run(s, 2.7, () => 0)
  const caught = s.started.lastIndexOf(true)
  assert.ok(caught > 0 && ready(s, caught) && nearest(s, 8) === caught && !press(s, 8))
  run(s, 1.95)
  assert.ok(auto ? press(s, caught) : s.on[caught] || press(s, caught))
}
for (const auto of [0, 1]) {
  const s = grid(1, { auto, hue: 1e6 })
  let picks = 0
  s.perm.spread = 0
  for (let k = 0; k < 100 && !black(s); k++) {
    const i = s.worth.findIndex((w, i) => w && !s.on[i] && ready(s, i)), fresh = !s.started[i]
    if (i >= 0 && press(s, i) && fresh) picks++
    run(s, 2.1)
  }
  assert.ok(black(s) && picks === 9)
  assert.ok(s.worth.every((_, i) => !ready(s, i) && !press(s, i)))
}
const line = (levels, seconds) => {
  const s = enter(newStage(5, 1, Array(5).fill([245, 84, 63])), 1, { reach: 1, pixels: 0, known: 2, seen: [], perm: { direct: 0, double: 0, base: 0, spread: 1 } }), lost = [0, 0, 0, 0, 0], beats = []
  Object.assign(s.levels, { auto: 1, hue: 9, ...levels })
  s.started.fill(true)
  s.far = [0, 1, 2, 3, 4]
  for (let k = 0; k < seconds * 60; k++) step(s, 1 / 60, (i, hue) => (lost[i] += hue, beats.push([i, s.beat])), () => 1)
  return { lost, beats }
}
for (const sync of [0, 1]) line({ sync }, 2000).lost.forEach((n, i) => assert.ok(Math.abs(n / (Math.round(10 * 0.8 ** i) * 1000 * 0.8 ** i) - 1) < 0.01, `${sync} ${i} ${n}`))
assert.ok(line({ sync: 1 }, 100).beats.every(([, beat]) => beat < 0.01))
const jump = enter(newStage(5, 1, Array(5).fill([245, 84, 63])), 1, { reach: 1, pixels: 0, known: 2, seen: [], perm: { direct: 0, double: 0, base: 0, spread: 1 } })
Object.assign(jump.levels, { auto: 1, spread: 1 })
jump.worth[1] = 0
press(jump, 0)
run(jump, 2.1, () => 0)
assert.deepEqual([jump.far[2], kept(jump, 2)], [2, 0.8 ** 2])
press(jump, 2)
assert.equal(jump.far[2], 0)
assert.ok(!stats(grid(1, {}, true)).beam)
run(sick, 60, () => 0)
assert.equal(sick.started.filter(Boolean).length, 9)
const wide = grid(1, { auto: 1, spread: 1, count: 2, reach: 10 })
press(wide, 4)
run(wide, 2.1, () => 0)
assert.deepEqual([1, 3, 5, 7].map(i => wide.started[i]), [false, true, true, true])
assert.ok(Math.abs(kept(wide, 5) - 0.9) < 1e-9)
const wall = grid(1, { auto: 1, spread: 1 })
for (const i of [1, 3, 5, 7]) wall.worth[i] = 0
press(wall, 4)
run(wall, 60, () => 0)
assert.equal(wall.started.filter(Boolean).length, 1)

const loose = grid(2, { auto: 1 })
loose.perm.spread = 0
const join = i => {
  align(loose, i)
  loose.started[i] = true
}
for (const i of [0, 4, 8]) {
  join(i)
  run(loose, 0.4)
}
buy(rich(loose), id('sync'))
join(2)
const beats = []
for (let k = 0; k < 1200; k++) {
  const now = []
  step(loose, 1 / 60, (i, hue, own) => own && now.push(i))
  if (now.length) beats.push(now.length)
}
assert.ok(beats.length > 3 && beats.every(n => n === 4), beats.join())

const last = one([1, 0, 0])
last.levels.auto = 1
last.levels.hue = 0
press(last, 0)
run(last, 2.1)
assert.equal(last.worth[0], 0)
const lots = one([245, 84, 63])
hit(lots, 0, undefined, { ...stats(lots), gain: 256 * 101 * 2 + 256 * 3 + 5 })
assert.deepEqual(lots.gone, [256 * 101 * 2 + 256 * 3 + 5, 205, 2])
hit(lots, 0, undefined, { ...stats(lots), gain: 1e9 })
assert.deepEqual([lots.gone, lots.worth[0]], [[before, 63 * 101 + 84, 63], 0])
assert.equal(last.hue, 1)
assert.ok(!last.on[0] && !press(last, 0))

const clear = board => {
  const { w, h, colors } = starters[board], s = enter(newStage(w, h, colors), board, { ...newStage(1, 1, [[1, 1, 1]]), known: board > 1 ? 2 : 0 }), known = s.known, start = s.worth.map((_, i) => shade(s, i))
  assert.equal(w * h, colors.length)
  assert.deepEqual(start, colors)
  Object.assign(s.levels, { hue: 300, auto: 1, speed: 20 })
  s.started.fill(true)
  while (!black(s)) step(s, 0.1, undefined, () => 1)
  settle(s)
  return [known, s.known, s.gone.map(n => n > 0), shade(s, 0)]
}
assert.deepEqual([0, 1, 2].map(clear), [[0, 0, [true, false, false], [0, 70, 35]], [0, 2, [true, true, true], [0, 0, 0]], [2, 2, [true, true, true], [0, 0, 0]]])
const wired = enter(newStage(3, 3, Array(9).fill([245, 84, 63])), 3, { ...newStage(1, 1, [[1, 1, 1]]), perm: { base: 1, spread: 1, direct: 0, double: 0 }, hide: true })
assert.deepEqual([wired.levels.auto, wired.hide, firstStage().levels.auto, firstStage().hide], [1, true, 0, false])
press(wired, 4)
assert.ok(run(wired, 10).length > 3)
assert.equal(firstStage().worth[0], 255)
assert.deepEqual([255, 120, 0].map(w => shade(Object.assign(firstStage(), { worth: [w] }), 0)), [[255, 70, 35], [120, 70, 35], [0, 70, 35]])

assert.equal(JSON.parse(readFileSync('assets/art/desaturation_grid_stages.json', 'utf8')).stages.length, 45)
console.log('rules ok')
