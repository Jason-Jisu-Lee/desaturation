const WAYS = [[1, 0], [0, 1], [-1, 0], [0, -1]]

export function next({ w, h }: { w: number, h: number }, i: number, color: (i: number) => boolean, idle: (i: number) => boolean, roll: () => number) {
  const found: number[] = []
  for (const [dx, dy] of WAYS) {
    let x = i % w + dx, y = Math.floor(i / w) + dy
    while (x >= 0 && y >= 0 && x < w && y < h && !color(y * w + x)) {
      x += dx
      y += dy
    }
    if (x >= 0 && y >= 0 && x < w && y < h && idle(y * w + x)) found.push(y * w + x)
  }
  return found.length ? found[Math.min(found.length - 1, Math.floor(roll() * found.length))] : -1
}
