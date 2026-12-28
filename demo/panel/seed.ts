declare const BUILD: string

if (parent !== window) Object.defineProperty(window, 'localStorage', { value: { getItem: () => null, setItem() {} } })
else if (localStorage.getItem('build') !== BUILD) {
  localStorage.removeItem('desaturation')
  localStorage.setItem('build', BUILD)
}
