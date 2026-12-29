import file from '../../assets/art/desaturation_grid_stages.json'
import { starters } from '../../data/starters'
import { enter, newStage, type Kept, type Stage } from '../rules/stage'
import { fromRgb, toRgb } from '../rules/worth'

const svg = (w: number, h: number, body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" shape-rendering="crispEdges">${body}</svg>`)}`

export const boards = [
  ...starters.map(({ name, w, h, colors }) => ({ name, w, h, src: svg(w, h, colors.map((c, i) => `<rect x="${i % w}" y="${Math.floor(i / w)}" width="1" height="1" fill="rgb(${toRgb(c)})"/>`).join('')) })),
  ...file.stages.map(({ name, w, h, png }) => ({ name, w, h, src: 'data:image/png;base64,' + png })),
]

export async function load(board: number, kept: Kept): Promise<Stage> {
  const { w, h, src } = boards[board], test = starters[board]
  if (test) return enter(newStage(w, h, test.colors), board, kept)
  const img = Object.assign(new Image(), { src }), g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d')!
  await img.decode()
  g.drawImage(img, 0, 0)
  const { data } = g.getImageData(0, 0, w, h)
  return enter(newStage(w, h, Array.from({ length: w * h }, (_, i) => fromRgb(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]))), board, kept)
}
