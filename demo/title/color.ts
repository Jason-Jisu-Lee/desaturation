const TURN = Math.PI * 2, FULL = [0.76, 0.16], DARK = [11, 11, 14], LIGHT = [236, 235, 230], FLIP = 0.56, STEPS = 1024

const linear = (v: number) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, curve = (v: number) => v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055

export const part = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)))
export const smooth = (k: number) => k * k * (3 - 2 * k)
export const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k)
export const css = (c: number[]) => `rgb(${c.map(Math.round).join()})`
export const parse = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number)

function toLch(color: number[]) {
  const [r, g, b] = color.map(v => linear(v / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(x, y), Math.atan2(y, x)]
}

function fromLch(L: number, C: number, h: number) {
  const x = C * Math.cos(h), y = C * Math.sin(h)
  const l = (L + 0.3963377774 * x + 0.2158037573 * y) ** 3, m = (L - 0.1055613458 * x - 0.0638541728 * y) ** 3, s = (L - 0.0894841775 * x - 1.291485548 * y) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => curve(Math.min(1, Math.max(0, v))) * 255)
}

function kept(f: (u: number) => number[]) {
  const list: number[][] = []
  return (u: number) => {
    const n = Math.round(u * STEPS)
    return list[n + STEPS] ??= f(n / STEPS)
  }
}

export function journey(face: number[], ink: number[], most: number, start: number, soft: number) {
  const [L, C, h] = toLch(face), turns = most - ((h / TURN + most - start) % 1 + 1) % 1, light = (u: number) => FULL[0] + (L - FULL[0]) * smooth(part(u, 0.76, 1))
  return {
    face: kept(u => u >= 1 ? face : fromLch(light(u), FULL[1] + (C - FULL[1]) * smooth(part(u, 0.5, 0.78)), h + (1 - u) * turns * TURN)),
    ink: kept(u => {
      const now = light(u)
      return mix(DARK, mix(LIGHT, ink, part(now, FLIP, L)), L > FLIP ? 0 : part(FLIP - now, -soft, soft))
    }),
  }
}
