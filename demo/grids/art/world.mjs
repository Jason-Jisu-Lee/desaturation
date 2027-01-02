import { clamp, hash2, mix, picture, valueNoise } from './kit.mjs'
import { cloud } from './cloud.mjs'
import { crown, limb } from './leaves.mjs'
import { PEAK, mountain } from './mountain.mjs'
import { billow, plume } from './plume.mjs'

const W = 1000, FALLS = [[303, 25], [530, 58], [733, 30]], MOON = [196, 176, 62]
const blend = (a, b, t) => a.map((v, k) => mix(v, b[k], t))

export function world() {
  const p = picture(W, W), { ramp, put } = p
  const SKY = ramp(Array.from({ length: 19 }, (_, i) => i < 9 ? blend([30, 54, 19], [24, 66, 42], i / 9) : blend([24, 66, 42], [15, 88, 71], (i - 9) / 9)))
  const PALE = ramp([[30, 44, 66], [34, 56, 74], [38, 72, 83], [42, 84, 90]])
  const SMOKE = ramp([[346, 26, 34], [356, 30, 43], [8, 40, 54], [18, 58, 66], [30, 80, 78], [42, 92, 89]])
  const HAZE = ramp([[2, 42, 52], [358, 40, 46], [352, 38, 40]])
  const ROCK = ramp([[324, 40, 7], [320, 39, 11], [315, 38, 16], [309, 37, 22], [303, 37, 29], [297, 34, 38], [290, 36, 50]])
  const GLOW = ramp([[352, 62, 24], [2, 78, 34]]), FLOW = ramp([[6, 84, 33], [11, 90, 43], [20, 94, 53], [33, 96, 63], [45, 97, 76], [52, 96, 91]])

  for (let y = 0; y < 720; y++) for (let x = 0; x < W; x++) {
    const t = (y / 640) ** 0.9 * 18 + (valueNoise(x * 0.004, y * 0.03, 3) - 0.5) * 2.6 + (valueNoise(x * 0.018, y * 0.15, 4) - 0.5) * 0.7
    put(x, y, SKY[clamp(Math.floor(t), 0, 18)])
  }
  const [mx, my, mr] = MOON, holes = [[-18, -20, 15], [20, -6, 10], [-6, 18, 12], [28, 24, 8], [-34, 10, 7], [4, -40, 6], [12, 40, 6], [-26, 34, 5]]
  for (let j = -mr; j <= mr; j++) for (let i = -mr; i <= mr; i++) if (Math.hypot(i, j) <= mr) {
    let tone = 2.75 - (i * 0.5 + j * 0.6) / mr * 1.3 + (valueNoise((mx + i) * 0.045, (my + j) * 0.045, 9) - 0.5) * 1.8
    for (const [a, b, r] of holes) {
      const d = Math.hypot(i - a, j - b) / r
      if (d < 1) tone += (i - a + j - b) / r * 0.8 - 0.35
      else if (d < 1.18) tone += 0.5
    }
    put(mx + i, my + j, PALE[clamp(Math.round(tone), 0, 3)])
  }
  for (const [x, y, long, high, seed] of [[96, 322, 260, 34, 3], [318, 398, 170, 20, 8], [880, 452, 250, 32, 5], [22, 470, 150, 15, 9], [356, 84, 190, 15, 12], [690, 350, 120, 11, 6]]) cloud(p, SMOKE.slice(2), x, y, long, high, seed)
  plume(p, SMOKE, [PEAK[0] + 2, PEAK[1] + 4], [800, 22], 5)

  ;[[610, 74, 0.011, 1], [642, 62, 0.014, 4], [668, 48, 0.019, 7]].forEach(([base, high, f, seed], n) => {
    for (let x = 0; x < W; x++) {
      const top = base - high * valueNoise(x * f, seed, 20) ** 1.3 * 1.7 - 9 * valueNoise(x * f * 5, seed, 21)
      for (let y = Math.round(top); y < 730; y++) put(x, y, HAZE[clamp(n + (valueNoise((x + (y - top) * 0.5) * 0.05, y * 0.02, 22 + n) > 0.62 ? -1 : 0), 0, 2)])
    }
  })
  mountain(p, ROCK, GLOW, FLOW)

  const lip = x => 716 + 62 * (valueNoise(x * 0.0085, 4, 30) - 0.5) + 20 * (valueNoise(x * 0.03, 1, 30) - 0.5) + 6 * (valueNoise(x * 0.11, 1, 31) - 0.5), shore = x => 822 + 20 * (valueNoise(x * 0.012, 2, 32) - 0.5) + 30 * (Math.abs(x - 530) / 530) ** 2
  for (let x = 0, n = 0; x < W; n++) {
    const wide = 5 + Math.floor(hash2(n, 1, 33) * 9), face = hash2(n, 2, 33), top = lip(x) + hash2(n, 3, 33) * 12, step = 40 + hash2(n, 4, 33) * 60
    for (let i = 0; i < wide && x + i < W; i++) for (let y = Math.round(top); y < shore(x + i) + 3; y++) {
      const low = (y - top) / 120, ledge = (y - top + n * 17) % step
      const tone = 2.9 + face * 1.5 - low * 1.9 - (i > wide * 0.66 ? 1.5 : i < 1 ? -1 : 0) + (y < top + 3 ? 2 : ledge < 2 ? 1 : ledge > step - 3 ? -1.4 : 0) + (valueNoise((x + i) * 0.2, y * 0.06, 34) - 0.5)
      put(x + i, y, ROCK[clamp(Math.round(tone), 0, 6)])
    }
    x += wide
  }
  for (let k = 0; k < 420; k++) {
    const x = Math.round(hash2(k, 1, 35) * W), down = hash2(k, 2, 35) ** 2.6
    if (FALLS.every(([fx, w]) => Math.abs(x - fx) > w + 8) && valueNoise(x * 0.03, down * 3, 36) > 0.25 + down * 0.5) clumpAt(x, Math.round(lip(x) + 2 + down * 100), 4 + 5 * hash2(k, 3, 35), 3.6 - down * 2, k)
  }
  function clumpAt(x, y, r, tone, seed) {
    crown(p, [[x, y, Math.round(r * 1.5), Math.round(r)]], [ROCK], { cx: x, cy: y, rx: r * 3, ry: r * 3, size: 3.4, seed: seed % 97 + tone })
  }

  const heat = (x0, y, x = x0 + 70 * (valueNoise(y * 0.06, x0 * 0.004, 39) - 0.5)) => Math.max(...FALLS.map(([fx, w]) => Math.exp(-Math.max(0, Math.abs(x - fx) - w - (y - 820) * 0.25) / (26 + w * 0.9 + (y - 820) * 0.3)))) * (1 - (y - 820) / 420)
  for (let x = 0; x < W; x++) for (let y = Math.round(shore(x)); y < W; y++) {
    const tone = 0.7 + heat(x, y) * 3.6 + (valueNoise(x * 0.013, y * 0.17, 40) - 0.5) * 2.2 + (valueNoise(x * 0.05, y * 0.5, 41) - 0.5) * 1.2 - (y < shore(x) + 4 ? 0.9 : 0)
    put(x, y, FLOW[clamp(Math.round(tone), 0, 5)])
  }
  for (let k = 0; k < 250; k++) {
    const t = ((k + 0.5) / 250) ** 0.75, y = Math.round(842 + t * 158), x = Math.round(hash2(k, 1, 42) * W), a = (5 + 26 * t) * (0.5 + 0.8 * hash2(k, 2, 42)), b = a * 0.3
    if (heat(x, y) > 0.42 + 0.3 * hash2(k, 3, 42)) continue
    for (let j = -Math.ceil(b); j <= b + 2; j++) for (let i = -Math.ceil(a); i <= a; i++) {
      const turn = Math.atan2(j / b, i / a), edge = 0.8 + 0.3 * valueNoise(Math.cos(turn) * 2 + k, Math.sin(turn) * 2, 43), d = Math.hypot(i / a, j / b)
      if (d < edge) put(x + i, y + j, ROCK[clamp(Math.round(2.5 - i / a * 0.8 - j / b * 0.9 + (valueNoise((x + i) * 0.16, (y + j) * 0.4, 44) - 0.5) * 1.8 + (d > edge - 0.14 && j < 0 ? 1.4 : 0)), 0, 5)])
      else if (Math.hypot(i / a, (j - 2) / b) < edge && j > 0) put(x + i, y + j, GLOW[0])
    }
  }
  for (const [fx, w] of FALLS) for (let y = Math.round(lip(fx)) - 20; y < shore(fx) + 6; y++) for (let x = fx - w * 2; x <= fx + w * 2; x++) {
    const t = (y - lip(fx)) / 110, left = x < fx ? 1 : 2, pour = clamp((y - lip(fx) + 20) / 24)
    const edge = mix(w * 0.3 + 5, w, pour * pour * (3 - 2 * pour)) * (1 + 0.16 * Math.max(0, t)) + w * 0.3 * (valueNoise(y * 0.02, fx + left, 45) - 0.5) + 4 * (valueNoise(y * 0.16, left, 44) - 0.5) * pour, d = Math.abs(x - fx) / edge
    const split = valueNoise((x + 5 * valueNoise(y * 0.03, fx, 43)) * (2.6 / w + 0.035), fx + y * 0.005, 42), start = 0.02 + 0.7 * valueNoise(x * 0.11, fx, 41)
    if (d > 1 || t > start && split > 0.66 + 0.05 * hash2(x, 1, 40)) continue
    const thread = valueNoise(x * 0.3, y * 0.012, 46) * 0.65 + valueNoise(x * 0.8, y * 0.03, 47) * 0.35, near = t > start && split > 0.61 || d > 0.93
    put(x, y, FLOW[near ? 1 : clamp(Math.round(2.4 + (thread - 0.5) * 5.4 * clamp(t * 6 + 0.9, 0.2) + (1 - d) * 1.3 + clamp(0.25 - t, 0, 0.45) * 4), 1, 5)])
  }
  for (const [fx, w] of FALLS) for (let k = 0; k < w * 1.5; k++) {
    const u = (hash2(k, fx, 48) + hash2(k, fx, 51)) - 1, r = (3 + 8 * hash2(k, fx, 50)) * (1.15 - Math.abs(u))
    billow(p, Math.round(fx + u * (w + 26)), Math.round(shore(fx) + 7 - hash2(k, fx, 49) * 24 * (1 - u * u)), r, 4.2, SMOKE, k + fx)
  }

  const bank = (masses, cx, cy, rx, ry, seed) => crown(p, masses, [ROCK], { cx, cy, rx, ry, size: 11, seed, thin: 0.1 })
  const blades = (x, y, n, long, seed) => {
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n * 2 - 1, a = u * 1.25 + (hash2(k, seed, 51) - 0.5) * 0.2, l = long * (0.7 + 0.45 * hash2(k, seed, 52)) * (1 - Math.abs(u) * 0.2)
      limb(p, [[x + u * 9, y], [x + Math.sin(a) * l * 0.55, y - Math.cos(a) * l * 0.62], [x + Math.sin(a) * l * 1.02, y - Math.cos(a) * l * 0.82 + Math.abs(a) * l * 0.16]], 8, 1, ROCK.slice(0, 6), k + seed)
    }
  }
  bank([[40, 870, 100, 52], [150, 930, 110, 44], [30, 950, 130, 70], [250, 984, 96, 34]], 110, 940, 240, 110, 3)
  bank([[985, 890, 84, 50], [890, 950, 92, 42], [985, 965, 110, 60], [800, 992, 80, 26]], 900, 950, 220, 100, 8)
  blades(84, 912, 13, 128, 1)
  blades(196, 972, 11, 92, 2)
  blades(930, 928, 13, 120, 3)
  blades(838, 990, 10, 78, 4)
  for (let k = 0; k < 70; k++) {
    const x = hash2(k, 1, 53) * W, y = 300 + hash2(k, 2, 53) * 640
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]].slice(0, k % 3 ? 2 : 4)) put(x + i, y + j, FLOW[4 + k % 2])
  }
  return p
}
