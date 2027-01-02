import { clamp, hash2, mix, valueNoise } from './kit.mjs'

const LIGHT = [-0.56, -0.66, 0.5]

export function limb(p, points, from, to, ramp, seed = 1) {
  const fine = []
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], d = points[Math.min(points.length - 1, i + 2)]
    for (let k = 0; k < 24; k++) {
      const t = k / 24, at = n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)
      fine.push([at(0), at(1)])
    }
  }
  fine.push(points.at(-1))
  const seen = new Map()
  fine.forEach(([x, y], k) => {
    const t = k / (fine.length - 1), r = mix(from, to, t) / 2, [nx, ny] = fine[Math.min(fine.length - 1, k + 1)], [qx, qy] = fine[Math.max(0, k - 1)], l = Math.hypot(nx - qx, ny - qy) || 1, ax = -(ny - qy) / l, ay = (nx - qx) / l
    for (let j = Math.floor(y - r - 1); j <= y + r + 1; j++) for (let i = Math.floor(x - r - 1); i <= x + r + 1; i++) {
      const d = Math.hypot(i - x, j - y)
      if (d > Math.max(0.55, r)) continue
      const key = j * 4096 + i, across = ((i - x) * ax + (j - y) * ay) / Math.max(1, r)
      if (!seen.has(key) || seen.get(key)[0] > d) seen.set(key, [d, across, ax, ay, t * fine.length, i, j])
    }
  })
  for (const [, across, ax, ay, along, i, j] of seen.values()) {
    const facing = across * (ax * LIGHT[0] + ay * LIGHT[1]), streak = valueNoise(across * 5 + seed * 9, along * 0.06, seed)
    const tone = 1.75 + facing * 2.3 + (streak > 0.62 ? 0.8 : streak < 0.3 ? -0.9 : 0)
    p.put(i, j, ramp[clamp(Math.round(tone), 0, ramp.length - 1)])
  }
}

export function clump(p, x, y, r, tone, ramp, seed) {
  const top = ramp.length - 1
  for (let j = -Math.ceil(r * 1.3); j <= r * 1.3; j++) for (let i = -Math.ceil(r * 1.3); i <= r * 1.3; i++) {
    const a = Math.atan2(j, i), d = Math.hypot(i, j * 1.12), edge = r * (0.74 + 0.42 * valueNoise(a * 1.9 + 7, seed * 3.1, seed) + 0.16 * (hash2(Math.round(a * 4), seed, 5) - 0.5))
    if (d > edge) continue
    const lit = (i * LIGHT[0] + j * LIGHT[1]) / r + 0.35 * (valueNoise((x + i) * 0.45, (y + j) * 0.45, 31) - 0.5)
    p.put(x + i, y + j, ramp[clamp(Math.round(tone + (lit > 0.34 ? 1 : lit < -0.3 ? -1 : 0)), 0, top)])
  }
  for (let k = 0; k < r * 1.5; k++) {
    const a = hash2(k, seed, 11) * Math.PI * 2, d = r * (0.8 + 0.5 * hash2(k, seed, 12)), lx = Math.round(x + Math.cos(a) * d), ly = Math.round(y + Math.sin(a) * d * 0.9), lit = -(Math.cos(a) * 0.6 + Math.sin(a) * 0.7)
    const c = ramp[clamp(Math.round(tone + (lit > 0.25 ? 1 : lit < -0.4 ? -1 : 0)), 0, top)], long = hash2(k, seed, 13) > 0.5
    p.put(lx, ly, c)
    p.put(lx + (long ? 1 : 0), ly + (long ? 0 : 1), c)
    if (hash2(k, seed, 14) > 0.5) p.put(lx + 1, ly + 1, c)
  }
}

export function crown(p, masses, ramps, { cx, cy, rx, ry, size = 7, seed = 1, thin = 0 }) {
  const open = (x, y, d) => d > 0.7 && valueNoise(x * 0.06, y * 0.08, seed + 20) < thin
  masses.forEach(([mx, my, mrx, mry, turn = 0], m) => {
    const ramp = ramps[turn], n = Math.round(mrx * mry / (size * size) * 1.9), all = []
    for (let y = -mry; y <= mry; y++) for (let x = -mrx; x <= mrx; x++) {
      const d = Math.hypot(x / mrx, y / mry)
      if (d < 0.7 + 0.2 * valueNoise((mx + x) * 0.12, (my + y) * 0.12, seed) && !open(mx + x, my + y, d)) p.put(mx + x, my + y, ramp[y > 0 ? 0 : 1])
    }
    for (let k = 0; k < n; k++) {
      const a = k * 2.39996 + m, d = Math.sqrt((k + 0.5) / n), u = Math.cos(a) * d + (hash2(k, m, seed) - 0.5) * 0.12, v = Math.sin(a) * d + (hash2(k, m, seed + 1) - 0.5) * 0.12
      const x = mx + u * mrx, y = my + v * mry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v))
      if (open(x, y, d)) continue
      const own = u * LIGHT[0] + v * LIGHT[1] * 1.25 + z * LIGHT[2], whole = (x - cx) / rx * LIGHT[0] + (y - cy) / ry * LIGHT[1]
      const tone = 2.3 + own * 2.7 + whole * 1.15 + (valueNoise(x * 0.07, y * 0.07, seed + 9) - 0.5) * 0.9
      all.push({ x, y, r: size * (0.72 + 0.5 * hash2(k, m, seed + 2)) * (d > 0.85 ? 0.72 : 1), tone: clamp(tone, 0.2, ramp.length - 1.6), at: v, s: k * 31 + m * 977 + seed })
    }
    for (const c of all.sort((a, b) => a.at - b.at)) clump(p, Math.round(c.x), Math.round(c.y), c.r, c.tone, ramp, c.s)
  })
}
