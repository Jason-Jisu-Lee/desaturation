import ten from '../../assets/fonts/jersey-10.woff2?url'
import fifteen from '../../assets/fonts/jersey-15.woff2?url'

export const fonts = Promise.all([['Jersey 10', ten], ['Jersey 15', fifteen]].map(([name, url]) => new FontFace(name, `url(${url})`).load().then(f => document.fonts.add(f), () => {})))
