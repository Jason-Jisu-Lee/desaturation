import type { Color } from './worth.ts'

const wheel = [
  ['Red', 'Salmon', 'Maroon'], ['Vermilion', 'Coral', 'Rust'], ['Orange', 'Apricot', 'Brown'], ['Amber', 'Maize', 'Bronze'],
  ['Yellow', 'Canary', 'Olive'], ['Lime', 'Citron', 'Moss'], ['Chartreuse', 'Pistachio', 'Fern'], ['Harlequin', 'Tea green', 'Clover'],
  ['Green', 'Mint', 'Forest'], ['Erin', 'Celadon', 'Hunter'], ['Emerald', 'Seafoam', 'Pine'], ['Aquamarine', 'Turquoise', 'Viridian'],
  ['Cyan', 'Celeste', 'Teal'], ['Capri', 'Sky', 'Petrol'], ['Azure', 'Cornflower', 'Prussian'], ['Cerulean', 'Powder', 'Sapphire'],
  ['Blue', 'Periwinkle', 'Navy'], ['Indigo', 'Lavender', 'Midnight'], ['Violet', 'Wisteria', 'Eggplant'], ['Purple', 'Mauve', 'Plum'],
  ['Magenta', 'Orchid', 'Byzantium'], ['Cerise', 'Carnation', 'Mulberry'], ['Rose', 'Hot pink', 'Claret'], ['Crimson', 'Pink', 'Burgundy'],
]
const strengths: [number, string][] = [[85, 'Vivid'], [65, 'Rich'], [45, 'Soft'], [25, 'Muted'], [0, 'Dusty']]
const lights: [number, string][] = [[90, 'faint'], [78, 'pale'], [45, ''], [34, 'deep'], [20, ''], [10, 'dark'], [0, 'inky']]
const grays: [number, string][] = [[98, 'White'], [85, 'Pale gray'], [65, 'Light gray'], [45, 'Gray'], [25, 'Dark gray'], [10, 'Charcoal'], [1, 'Ink'], [0, 'Black']]
const pick = (list: [number, string][], v: number) => list.find(([from]) => v >= from)![1]

export function nameOf([h, s, l]: Color) {
  if (l < 1) return 'Black'
  const at = Math.round(h / 256 * 24) % 24, gray = pick(grays, l)
  if (s < 3 || l > 98) return gray
  if (s < 9) return `${at < 8 || at > 20 ? 'Warm' : 'Cool'} ${gray.toLowerCase()}`
  return [pick(strengths, s), pick(lights, l), wheel[at][l >= 60 ? 1 : l < 34 ? 2 : 0].toLowerCase()].filter(Boolean).join(' ')
}
