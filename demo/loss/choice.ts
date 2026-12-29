import { frame } from './frame'
import { iris } from './iris'
import type { Loss } from './loss'
import { mosaic } from './mosaic'
import { sweep } from './sweep'

const DESIGNS: (Loss | null)[] = [null, sweep, iris, frame, mosaic]

let now = 0

export const choose = (n: number) => { now = n }
export const chosen = () => DESIGNS[now]
