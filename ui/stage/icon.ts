const icon = (...rows: string[]) => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges"><path d="${rows.flatMap((row, y) => [...row].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/></svg>`

export const cross = icon('#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#')
export const arrow = icon('...#..', '...##.', '######', '...##.', '...#..')
export const left = icon('....#', '...##', '..##.', '.##..', '##...', '.##..', '..##.', '...##', '....#')
export const right = icon('#....', '##...', '.##..', '..##.', '...##', '..##.', '.##..', '##...', '#....')
export const endless = icon('.##...##.', '#..#.#..#', '#...#...#', '#..#.#..#', '.##...##.')
