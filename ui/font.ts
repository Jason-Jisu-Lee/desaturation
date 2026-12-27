import url from '@fontsource-variable/pixelify-sans/files/pixelify-sans-latin-wght-normal.woff2?url'

export const font = new FontFace('Pixelify Sans', `url(${url})`, { weight: '400 700' }).load().then(f => document.fonts.add(f), () => {})
