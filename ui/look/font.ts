import url from '../../assets/fonts/jersey-15.woff2?url'

export const font = new FontFace('Jersey 15', `url(${url})`).load().then(f => document.fonts.add(f), () => {})
