import { homedir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { crc32, deflateSync } from 'node:zlib'

const core = name => import(pathToFileURL(`${homedir()}/.claude/skills/pixelcore/assets/engine/${name}.js`).href)
const { PixelBuf } = await core('gfx/pixelbuf')
export const { hash2, valueNoise } = await core('core/rng')

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a, b, t) => a + (b - a) * t
export const ease = t => t * t * (3 - 2 * t)

export function rgb(h, s, l) {
  const a = s / 100 * Math.min(l / 100, 1 - l / 100), at = n => {
    const k = (n + (h % 360 + 360) % 360 / 30) % 12
    return Math.round((l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255)
  }
  return at(0) << 16 | at(8) << 8 | at(4)
}

export function picture(w, h) {
  const colors = [], buf = new PixelBuf(w, h), ink = new Int16Array(w * h).fill(-1)
  buf.brush({ z: 0.5 })
  return {
    w, h, ink, colors, buf,
    ramp: list => list.map(c => colors.push(c) - 1),
    put(x, y, c) {
      x = Math.round(x)
      y = Math.round(y)
      if (x >= 0 && y >= 0 && x < w && y < h) ink[y * w + x] = c
    },
    get: (x, y) => x >= 0 && y >= 0 && x < w && y < h ? ink[y * w + x] : -1,
    done(shift = 0) {
      for (let i = 0; i < w * h; i++) {
        const [hue, s, l] = colors[ink[i]] ?? [0, 100, 50]
        buf.put(i % w, Math.floor(i / w), rgb(hue - shift, s, l))
      }
      return buf.albedo
    },
  }
}

export function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) raw[y * (w * 3 + 1) + 1 + x * 3 + k] = rgba[(y * w + x) * 4 + k]
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), size = Buffer.alloc(4), crc = Buffer.alloc(4)
    size.writeUInt32BE(data.length)
    crc.writeUInt32BE(crc32(body))
    return Buffer.concat([size, body, crc])
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0)
  head.writeUInt32BE(h, 4)
  head.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}
