export type Area = { x: number, y: number, s: number }

export type Loss = {
  long: number
  tag?: true
  draw: (g: CanvasRenderingContext2D, k: number, area: Area, ink: (alpha: number) => string, seed: number, goal: Area) => void
}

export const ease = (k: number) => k * k * (3 - 2 * k)

export const greyOf = ([r, g, b]: number[]) => Math.round(Math.sqrt(0.2126 * r * r + 0.7152 * g * g + 0.0722 * b * b))

export const vivid = (color: number[]) => color.map(v => Math.round(v * 255 / Math.max(...color, 1)))

export function shade(color: number[]) {
  const k = 0.38 * (1.25 - 0.75 * (0.299 * color[0] + 0.587 * color[1] + 0.114 * color[2]) / 255)
  return color.map((v, i) => v + ([13, 10, 31][i] - v) * k)
}
