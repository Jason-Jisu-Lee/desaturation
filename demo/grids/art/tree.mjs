import { clamp, ease, hash2, mix, picture, valueNoise } from './kit.mjs'
import { crown, limb } from './leaves.mjs'

const W = 500, FAR = 300, SHORE = 338, TX = 282, SUN = [126, 142, 50]

export function tree() {
  const p = picture(W, W), { ramp, put, get } = p
  const SKY = ramp(Array.from({ length: 13 }, (_, i) => [331 - i * 1.3, 40 + i * 2.6, 52 + 40 * (i / 12) ** 0.8]))
  const HALO = ramp([[334, 62, 84], [338, 70, 89]]), DISC = ramp([[44, 90, 95]])
  const CLOUD = ramp([[322, 38, 76], [328, 50, 83], [336, 66, 90], [344, 80, 95]])
  const PEAK = ramp([[322, 24, 74], [322, 24, 69], [326, 34, 83]]), RIDGE = ramp([[318, 22, 62], [318, 22, 57], [322, 26, 68]])
  const WOOD = ramp([[150, 24, 27], [150, 24, 34], [148, 26, 42]])
  const LEAF = [0, -14, 9].map(turn => ramp([[104, 44, 12], [107, 44, 18], [111, 43, 25], [116, 42, 33], [121, 43, 42], [127, 50, 53], [133, 62, 67]].map(([h, s, l]) => [h + turn, s, l])))
  const BARK = ramp([[12, 30, 9], [14, 28, 15], [18, 27, 23], [24, 27, 34], [32, 34, 50]])
  const GRASS = ramp([[138, 46, 13], [140, 46, 20], [143, 46, 28], [146, 44, 37], [149, 46, 48], [152, 56, 62]])
  const ROCK = ramp([[318, 12, 20], [320, 11, 32], [324, 12, 47], [334, 20, 65]])
  const BLOOM = ramp([[340, 85, 92], [350, 80, 76]]), SHINE = ramp([[340, 80, 96]])

  for (let y = 0; y < FAR; y++) for (let x = 0; x < W; x++) {
    const t = (y / FAR) ** 0.86 * 12 + (valueNoise(x * 0.006, y * 0.05, 3) - 0.5) * 1.5 + (valueNoise(x * 0.03, y * 0.22, 4) - 0.5) * 0.5, d = Math.hypot(x - SUN[0], y - SUN[1])
    put(x, y, d < SUN[2] ? DISC[0] : d < SUN[2] + 9 ? HALO[1] : d < SUN[2] + 25 && t < 10 ? HALO[0] : SKY[clamp(Math.floor(t), 0, 12)])
  }

  const cloud = (cx, cy, long, high, seed) => {
    const puffs = Array.from({ length: Math.round(long / 9) }, (_, k) => {
      const u = (k + 0.5) / Math.round(long / 9) * 2 - 1
      return [cx + u * long / 2, (1 - u * u) ** 0.7 * high * (0.55 + 0.7 * hash2(k, seed, 1)), 8 + 9 * hash2(k, seed, 2)]
    })
    for (let x = Math.floor(cx - long * 0.62); x < cx + long * 0.62; x++) {
      let top = 0
      for (const [px, h, r] of puffs) if (Math.abs(x - px) < r) top = Math.max(top, h * Math.sqrt(1 - ((x - px) / r) ** 2))
      const u = (x - cx) / (long * 0.62), low = Math.round(3 * (1 - u * u) * valueNoise(x * 0.07, seed, 5))
      if (top < 1 && valueNoise(x * 0.05, seed, 6) < 0.4) continue
      for (let y = Math.round(-top); y <= low; y++) {
        const k = -y / Math.max(6, high), edge = top + y
        const tone = k + (valueNoise(x * 0.09, (cy + y) * 0.13, seed) - 0.5) * 0.75 - u * 0.24 + (edge < 2.5 ? 0.35 : 0)
        put(x, cy + y, CLOUD[tone > 0.62 ? 3 : tone > 0.3 ? 2 : tone > 0.04 ? 1 : 0])
      }
    }
  }
  cloud(66, 214, 150, 24, 3)
  cloud(450, 196, 170, 30, 8)
  cloud(400, 72, 104, 13, 5)
  cloud(30, 66, 90, 10, 9)
  cloud(214, 30, 78, 8, 12)

  const range = (base, high, freq, seed, ink, rough) => {
    const top = x => base - high * (0.25 + 0.75 * Math.abs(Math.sin(x * freq + seed)) ** 1.25) - rough * (valueNoise(x * 0.06, seed, 2) - 0.5) - rough * 0.35 * (valueNoise(x * 0.2, seed, 3) - 0.5)
    for (let x = 0; x < W; x++) for (let y = Math.round(top(x)); y < FAR; y++) {
      const lean = x + (y - top(x)) * clamp(Math.cos(x * freq + seed) * Math.sin(x * freq + seed) * 5, -1, 1) * 0.55, slope = top(lean + 4) - top(lean - 4) + (valueNoise(lean * 0.09, y * 0.05, seed) - 0.5) * 5
      put(x, y, ink[slope < -1.2 ? 2 : slope > 2 ? 1 : 0])
    }
  }
  range(296, 74, 0.0165, 2.1, PEAK, 16)
  range(298, 40, 0.0215, 0.6, RIDGE, 12)
  for (let k = 0; k < 190; k++) {
    const x = hash2(k, 1, 40) * 520 - 10, near = Math.abs(x - TX) / 250, h = (7 + 12 * near ** 1.4) * (0.6 + 0.7 * hash2(k, 2, 40)), thin = hash2(k, 3, 40) > 0.45
    for (let y = 0; y < h; y++) {
      const t = y / h, half = thin ? t * 3.4 + (y % 3 === 0 ? 0.8 : 0) : 4.6 * Math.sqrt(1 - (1 - t * 1.05) ** 2 || 0)
      for (let i = -Math.round(half || 0); i <= (half || 0); i++) put(x + i, FAR - h + y, WOOD[i < -half * 0.35 ? 2 : i > half * 0.3 ? 0 : 1])
    }
  }
  for (let x = 0; x < W; x++) put(x, FAR - 1, WOOD[0])

  const far = p.ink.slice(), twin = new Map(), under = c => {
    if (c < 0) return c
    if (!twin.has(c)) {
      const [h, s, l] = p.colors[c]
      twin.set(c, p.colors.push([h, s * 0.94, l > 60 ? l * 0.93 - 1 : l * 0.9 + 3]) - 1)
    }
    return twin.get(c)
  }
  const sway = y => Math.round((0.4 + (y - FAR) / 46) * (valueNoise(y * 0.31, 2, 50) + 0.6 * valueNoise(y * 0.9, 7, 51) - 0.8) * 3)
  for (let y = FAR; y < W; y++) for (let x = 0; x < W; x++) {
    const up = FAR - 1 - Math.round((y - FAR) * 1.28), sx = clamp(x + sway(y), 0, W - 1)
    put(x, y, under(far[clamp(up, 0, FAR - 1) * W + sx]))
  }
  const still = p.ink.slice()

  const level = x => {
    const u = (x - TX) / 128
    return Math.abs(u) > 1 ? null : SHORE - 24 * (1 - u * u) ** 0.8 - 2.4 * (valueNoise(x * 0.06, 1, 60) - 0.5)
  }
  p.ink.fill(-1)
  const masses = [[-56, -26, 72, 44], [56, -30, 72, 44], [0, -6, 74, 36], [6, -88, 54, 30, 1], [-112, 0, 50, 29, 2], [118, -6, 50, 29], [-66, -60, 50, 30], [74, -62, 48, 28, 2], [-144, 34, 36, 19, 1], [146, 28, 36, 19, 1], [-24, -42, 52, 29, 2], [44, -32, 54, 29, 1], [-84, 32, 46, 21], [94, 34, 46, 21, 2], [4, 10, 50, 24], [-40, 46, 29, 13, 1], [48, 46, 29, 13]].map(([x, y, a, b, turn]) => [TX + x, 146 + y, a, b, turn])
  const wood = [
    [[[TX - 2, 262], [TX - 30, 222], [TX - 72, 190], [TX - 124, 172]], 15, 3], [[[TX, 262], [TX + 34, 220], [TX + 78, 186], [TX + 132, 166]], 15, 3],
    [[[TX - 2, 250], [TX - 14, 200], [TX - 42, 140], [TX - 66, 96]], 14, 3], [[[TX + 2, 250], [TX + 16, 196], [TX + 40, 138], [TX + 64, 92]], 13, 3],
    [[[TX, 240], [TX + 2, 180], [TX - 4, 110]], 11, 3], [[[TX - 46, 206], [TX - 74, 204], [TX - 102, 196]], 6, 2], [[[TX + 50, 205], [TX + 82, 204], [TX + 112, 192]], 6, 2],
  ]
  for (const [points, a, b] of wood) limb(p, points, a, b, BARK, points[1][0])
  crown(p, masses, LEAF, { cx: TX, cy: 142, rx: 176, ry: 108, size: 7, seed: 5, thin: 0.26 })
  limb(p, [[TX - 2, SHORE - 12], [TX - 4, 292], [TX + 1, 262], [TX - 1, 238]], 27, 21, BARK, 3)
  for (const [x, y, w] of [[-34, 2, 10], [30, 3, 10], [-17, 6, 9], [15, 7, 8]]) limb(p, [[TX + x * 0.22, 296], [TX + x * 0.5, 311], [TX + x, SHORE - 21 + y]], w, 3, BARK, x + 50)

  for (let x = TX - 128; x <= TX + 128; x++) {
    const top = level(x)
    if (top === null) continue
    for (let y = Math.round(top); y <= SHORE; y++) {
      const c = get(x, y), deep = (y - top) / 24, shade = Math.hypot((x - TX - 14) / 96, (y - SHORE + 15) / 13)
      if (BARK.includes(c) && y < SHORE - 15 + 3 * hash2(x, 1, 62)) continue
      const tone = 3.5 - deep * 2.1 - (x - TX) / 128 * 0.7 - (shade < 0.9 ? 1.5 : shade < 1.05 ? 0.7 : 0) + (valueNoise(x * 0.16, y * 0.42, 61) - 0.5) * 1.5
      put(x, y, y >= SHORE - 1 ? ROCK[0] : GRASS[clamp(Math.round(tone), 0, 5)])
    }
    for (let k = 0; k < 2; k++) if (hash2(x, k, 63) > 0.45) {
      const h = 2 + Math.floor(hash2(x, k, 64) * 4), lean = hash2(x, k, 65) - 0.5, y0 = Math.round(top + k * 7 * hash2(x, k, 66))
      if (Math.abs(x - TX) < 16 && !k) continue
      for (let j = 0; j < h; j++) put(x + lean * j, y0 - j, GRASS[clamp((Math.abs(x - TX) < 74 ? 2 : 3) + (j > h * 0.5 ? 1 : 0) - (x > TX + 50 ? 1 : 0), 0, 5)])
    }
  }
  const stone = (x, y, a, b) => {
    for (let j = -b; j <= 0; j++) for (let i = -a; i <= a; i++) {
      const e = Math.hypot(i / a, j / b)
      if (e <= 1) put(x + i, y + j, ROCK[j > -b * 0.25 ? 0 : -i / a - j / b > 1.05 ? 3 : -i / a - j / b > 0.3 ? 2 : 1])
    }
  }
  for (const s of [[-119, 1, 9, 7], [-104, 2, 6, 4], [116, 1, 11, 8], [100, 2, 6, 4], [-58, 3, 7, 4], [66, 3, 5, 3], [131, 2, 4, 3], [-133, 2, 4, 2]]) stone(TX + s[0], SHORE + s[1], s[2], s[3])
  for (let k = 0; k < 26; k++) {
    const x = Math.round(TX + (hash2(k, 1, 70) * 2 - 1) * 104), top = level(x), y = Math.round(top + 3 + hash2(k, 2, 70) * 11)
    if (Math.abs(x - TX) < 36) continue
    put(x, y, BLOOM[0])
    put(x + 1, y, BLOOM[0])
    put(x, y + 1, BLOOM[1])
  }

  const front = p.ink.slice()
  p.ink.set(still)
  for (let y = 0; y < SHORE + 4; y++) for (let x = 0; x < W; x++) if (front[y * W + x] >= 0) put(x, y, front[y * W + x])
  for (let y = SHORE + 1; y < W; y++) {
    const up = SHORE - Math.round((y - SHORE) * 1.62), move = Math.round((0.3 + (y - SHORE) / 42) * (valueNoise(y * 0.34, 3, 80) + 0.7 * valueNoise(y * 0.85, 4, 81) - 0.85) * 3.4)
    if (up >= 0) for (let x = 0; x < W; x++) {
      const c = front[up * W + clamp(x + move, 0, W - 1)], own = front[y * W + x]
      if (own < 0 && c >= 0) put(x, y, under(c))
    }
  }
  const streak = (y, x, long, c) => {
    for (let i = 0; i < long; i++) put(x + i, y, c)
  }
  for (let k = 0; k < 230; k++) {
    const t = hash2(k, 1, 90) ** 0.8, y = Math.round(SHORE + 8 + t * 150), long = Math.round(mix(5, 34, t) * (0.4 + hash2(k, 2, 90))), x = Math.round(hash2(k, 3, 90) * (W + 40) - 20)
    for (let i = 0; i < long; i++) {
      const edge = Math.min(i, long - i) < long * 0.16
      if (!edge || (i & 1)) put(x + i, y, still[clamp(y, 0, W - 1) * W + clamp(x + i, 0, W - 1)])
    }
  }
  for (let k = 0; k < 46; k++) {
    const t = hash2(k, 4, 90), y = Math.round(FAR + 4 + t * 190), wide = 10 + t * 34, x = SUN[0] + (hash2(k, 5, 90) * 2 - 1) * wide
    streak(y, Math.round(x - 6 * t - 2), Math.round(4 + hash2(k, 6, 90) * 15 * (0.4 + t)), SHINE[0])
  }
  for (let x = TX - 142; x < TX + 142; x++) if (front[(SHORE + 2) * W + x] < 0 && valueNoise(x * 0.11, 3, 91) > 0.34) put(x, SHORE + 2 + (Math.abs(x - TX) > 126 ? -1 : 0), SHINE[0])
  return p
}
