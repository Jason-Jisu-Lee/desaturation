export const N = 18

const small = document.createElement('canvas'), s = small.getContext('2d')!, data = s.createImageData(small.width = N, small.height = N)

export function cells(g: CanvasRenderingContext2D, side: number, color: (i: number) => number[]) {
  for (let i = 0; i < N * N; i++) {
    data.data.set(color(i), i * 4)
    data.data[i * 4 + 3] = 255
  }
  s.putImageData(data, 0, 0)
  g.imageSmoothingEnabled = false
  g.drawImage(small, 0, 0, side, side)
}
