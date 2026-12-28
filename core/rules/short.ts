export function short(n: number) {
  for (const [size, from, unit] of [[1e6, 1e6, 'M'], [1e3, 1e4, 'k']] as const) if (n >= from) return +(Math.floor(n / size * 10) / 10).toFixed(n >= size * 100 ? 0 : 1) + unit
  return String(n)
}
