const N = 18, LATE = 0.34, GRAIN = 0.16

const small = document.createElement('canvas'), s = small.getContext('2d')!, data = s.createImageData(small.width = N, small.height = N)

const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

export function blocks(land: number, k: number) {
  const wait = Math.min(LATE, 0.8 / land), x = noise(k + 1) * N, y = noise(k + 40) * N, far = Math.hypot(Math.max(x, N - x), Math.max(y, N - y))
  const late = Array.from({ length: N * N }, (_, i) => (Math.hypot(i % N + 0.5 - x, Math.floor(i / N) + 0.5 - y) / far * (1 - GRAIN) + noise(i + k * 999) * GRAIN) * wait)
  return (g: CanvasRenderingContext2D, p: number, tone: (u: number) => number[], side: number) => {
    late.forEach((at, i) => {
      data.data.set(tone(1 - (1 - Math.min(1, (p - at) / (1 - wait))) ** 1.6), i * 4)
      data.data[i * 4 + 3] = 255
    })
    s.putImageData(data, 0, 0)
    g.imageSmoothingEnabled = false
    g.drawImage(small, 0, 0, side, side)
  }
}
