const HUES = 256, SATS = 101

export type Color = [number, number, number]

export const worthOf = ([h, s, l]: Color) => (l * SATS + s) * HUES + h

export const colorOf = (worth: number): Color => [worth % HUES, Math.floor(worth / HUES) % SATS, Math.floor(worth / HUES / SATS)]

export function fromRgb(r: number, g: number, b: number): Color {
  const hi = Math.max(r, g, b) / 255, lo = Math.min(r, g, b) / 255, d = hi - lo, l = (hi + lo) / 2
  if (!d) return [0, 0, Math.round(l * 100)]
  const turn = hi * 255 === r ? (g - b) / 255 / d + 6 : hi * 255 === g ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4
  return [Math.round(turn / 6 * HUES) % HUES, Math.round(d / (1 - Math.abs(2 * l - 1)) * 100), Math.round(l * 100)]
}

export function toRgb([h, s, l]: Color): Color {
  const L = l / 100, a = s / 100 * Math.min(L, 1 - L), at = (n: number) => {
    const k = (n + h / HUES * 12) % 12
    return Math.round((L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255)
  }
  return [at(0), at(8), at(4)]
}
