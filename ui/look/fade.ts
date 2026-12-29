export const SOFT = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

const turn = (el: HTMLElement, from: number, to: number, duration: number) => el.animate([{ opacity: from }, { opacity: to }], { duration, easing: 'ease-in-out', fill: 'backwards' }).finished

export const fadeIn = (el: HTMLElement) => turn(el, 0, 1, 500)

export async function fadeOut(el: HTMLElement) {
  el.inert = true
  await turn(el, 1, 0, 600)
  el.style.opacity = '0'
}
