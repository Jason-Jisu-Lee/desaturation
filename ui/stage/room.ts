export const SIDE = 304

export const goalOf = (w: number) => [w - SIDE + 64, 60]

export const middleOf = (w: number, h: number) => [Math.floor((w - SIDE) / 2), Math.floor(h / 2)]
