export const PAN = 0.75, HOLD = 0.15, BUILT = 0.95

export function arrive(el: HTMLElement, [x, y]: number[], scale: number) {
  el.classList.add('arriving')
  el.animate([{ translate: `${x * scale}px ${y * scale}px` }, { translate: '0 0' }], { duration: PAN * 1000, delay: HOLD * 1000, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'backwards' })
  setTimeout(() => el.classList.remove('arriving'), BUILT * 1000)
}
