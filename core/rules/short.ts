const units = [[1e15, 'Q'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'k']] as const

export function short(n: number) {
  if (n < 1e4) return String(n)
  if (n >= 1e18) return n.toExponential(3).replace(/(\.\d)\d*e\+/, '$1e')
  const [size, unit] = units.find(([size]) => n >= size)!, tenths = Math.floor(n * 10 / size)
  return (tenths < 1000 ? tenths / 10 : Math.floor(tenths / 10)) + unit
}
