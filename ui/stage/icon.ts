const icon = (...rows: string[]) => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges"><path d="${rows.flatMap((row, y) => [...row].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/></svg>`
export const arrow = icon('...#..', '...##.', '######', '...##.', '...#..')
export const left = icon('....#', '...##', '..##.', '.##..', '##...', '.##..', '..##.', '...##', '....#')
export const right = icon('#....', '##...', '.##..', '..##.', '...##', '..##.', '.##..', '##...', '#....')
export const endless = icon('.##...##.', '#..#.#..#', '#...#...#', '#..#.#..#', '.##...##.')

const N = 26, SUB = [-0.375, -0.125, 0.125, 0.375], { abs, hypot } = Math

const smooth = (inside: (x: number, y: number) => boolean) => {
  const tones = ['', '']
  for (let i = 0; i < N * N; i++) {
    const x = i % N, y = i / N | 0, hits = SUB.flatMap(a => SUB.map(b => inside(x + a - 12, y + b - 12))).filter(Boolean).length
    if (hits > 3) tones[hits > 11 ? 0 : 1] += `M${x} ${y}h1v1h-1z`
  }
  return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges"><path d="${tones[0]}"/><path d="${tones[1]}" opacity=".45"/></svg>`
}

const quaver = (x: number, y: number) => hypot(x + 3.5 + (y - 7.5) * 0.3, (y - 7.5) * 1.25) < 4.9 || abs(x) < 1.5 && y > -11.5 && y < 7.5 || x > 0 && y < 4.5 && hypot(x + 2, y - 0.5) < 10.4 && hypot(x + 2.5, y - 2.5) > 8.4 && y > x - 10.5
const slash = (x: number, y: number) => abs(x - y) / Math.SQRT2

export const note = smooth(quaver)
export const mute = smooth((x, y) => slash(x, y) < 1.4 && abs(x + y) < 21 || quaver(x, y) && slash(x, y) > 3.2)
export const info = smooth((x, y) => abs(hypot(x, y) - 10) < 1.5 || abs(x) < 1.5 && (abs(y + 4) < 1.5 || abs(y - 2.5) < 3))
export const pause = smooth((x, y) => abs(abs(x) - 5) < 2.5 && abs(y) < 9.5)
export const gear = smooth((x, y) => hypot(x, y) > 3.6 && hypot(x, y) < 9.7 + Math.max(-1, Math.min(1, 1.8 * Math.cos(6 * Math.atan2(y, x)))) * 1.7)
export const cross = smooth((x, y) => abs(abs(x) - abs(y)) < 2.1 && abs(x) < 9.5 && abs(y) < 9.5)
