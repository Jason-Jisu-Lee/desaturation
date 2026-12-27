export function snap(root: HTMLElement) {
  const box = root.getBoundingClientRect(), s = box.width / root.offsetWidth
  for (const el of root.children as HTMLCollectionOf<HTMLElement>) {
    const x = (el.getBoundingClientRect().x - box.x) / s
    el.style.left = `${Math.floor(x + 1e-3) - x}px`
  }
}
