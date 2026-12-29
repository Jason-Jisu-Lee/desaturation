import file from '../../assets/art/desaturation_grid_stages.json'
import { enter, firstStage, newStage, type Kept, type Stage } from '../rules/stage'
import { fromRgb, toRgb } from '../rules/worth'

const pink = `rgb(${toRgb(firstStage().first[0]).join()})`

export const boards = [
  { w: 1, h: 1, src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="${pink}"/></svg>`)}` },
  ...file.stages.map(({ w, h, png }) => ({ w, h, src: 'data:image/png;base64,' + png })),
]

export async function load(board: number, kept: Kept): Promise<Stage> {
  if (!board) return enter(firstStage(), 0, kept)
  const { w, h, src } = boards[board], img = Object.assign(new Image(), { src }), g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d')!
  await img.decode()
  g.drawImage(img, 0, 0)
  const { data } = g.getImageData(0, 0, w, h)
  return enter(newStage(w, h, Array.from({ length: w * h }, (_, i) => fromRgb(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]))), board, kept)
}
