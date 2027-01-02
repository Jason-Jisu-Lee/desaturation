const BODY = [[16, -29], [18, -36], [22, -44], [25, -48], [32, -47], [34, -49], [33, -51], [28, -55], [23, -57], [19, -52], [14, -45], [8, -41], [-3, -38], [-13, -39], [-18, -37], [-21, -32], [-20, -25], [-13, -22], [-4, -22], [6, -21], [13, -24]]
const STROKES = [
  [[12, -27], [12, -14], [13, 0], 6, 2], [[7, -25], [6, -13], [6, 0], 5, 2],
  [[-16, -30], [-13, -19], [-18, -12], [-16, 0], 9, 3], [[-12, -26], [-8, -18], [-12, -11], [-10, 0], 7, 2],
  [[12, 0], [15, 0], 2, 2], [[5, 0], [8, 0], 2, 2], [[-17, 0], [-14, 0], 2, 2], [[-11, 0], [-8, 0], 2, 2],
  [[21, -55], [14, -58], 3, 1], [[-20, -36], [-24, -32], 3, 1],
  [[23, -57], [20, -64], [13, -70], [11, -78], [15, -86], 2.4, 1], [[20, -63], [26, -67], [28, -72], 1.6, 1], [[13, -70], [5, -73], [3, -78], 1.6, 1], [[11, -78], [6, -84], 1.4, 1],
  [[26, -57], [29, -64], [36, -69], [38, -77], [34, -85], 2.4, 1], [[29, -64], [35, -63], [39, -66], 1.6, 1], [[36, -69], [43, -72], [45, -77], 1.6, 1], [[38, -77], [42, -83], 1.4, 1],
]

const within = (x, y) => {
  let on = false
  BODY.forEach(([ax, ay], k) => {
    const [bx, by] = BODY[(k + 1) % BODY.length]
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) on = !on
  })
  return on
}

export function stag(x, y, paint) {
  const mask = new Set(), key = (i, j) => `${i},${j}`, add = (i, j) => mask.add(key(i, j))
  for (let j = -60; j <= 0; j++) for (let i = -30; i <= 40; i++) if (within(i, j)) add(i, j)
  for (const stroke of STROKES) {
    const points = stroke.filter(Array.isArray), [from, to] = stroke.slice(-2), total = points.length - 1
    for (let k = 0; k < total; k++) for (let s = 0; s <= 24; s++) {
      const t = s / 24, cx = points[k][0] + (points[k + 1][0] - points[k][0]) * t, cy = points[k][1] + (points[k + 1][1] - points[k][1]) * t, r = (from + (to - from) * (k + t) / total) / 2
      for (let j = Math.round(cy - r); j <= cy + r; j++) for (let i = Math.round(cx - r); i <= cx + r; i++) if (Math.hypot(i - cx, j - cy) <= Math.max(0.6, r)) add(i, j)
    }
  }
  for (const spot of mask) {
    const [i, j] = spot.split(',').map(Number), open = (a, b) => !mask.has(key(i + a, j + b))
    const edge = open(1, 0) || open(0, -1) && i > -19, near = open(2, 0) || open(1, -1) || open(2, -1)
    paint(x + i, y + j, j < -57 ? open(1, 0) ? 3 : 1 : j > -23 && i < 10 ? open(1, 0) ? 2 : 1 : edge ? 3 : near ? 2 : open(-1, 0) ? 0 : 1)
  }
}
