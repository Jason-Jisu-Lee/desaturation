import type { program } from '../gl/program'

export type Ring = { outer: number, band: number, spread: number, tone: number, at: number, left: number, hot: number, close: number, first: number[], fill: number[] }

export const ring = `
uniform vec3 uBand, uFill;
uniform vec2 uTint;
uniform float uSpread, uAt, uLeft, uHot;

const float TURN = 6.28318530718, HUES = 256., THIRD = HUES / 3.;

vec3 full(float hue) {
  vec3 k = mod(vec3(0, 8, 4) + hue / HUES * 12., 12.);
  return uTint.y - uTint.x * min(uTint.y, 1. - uTint.y) * max(vec3(-1), min(min(k - 3., 9. - k), 1.));
}

float cut(float t, float from, float wide, float unit) {
  return from < 0. || wide <= 0. ? 0. : cover((wide / 2. - abs(mod(t - from - wide / 2. + 128., HUES) - 128.)) * unit);
}

vec3 ring(vec2 p) {
  if (uSpread <= 0.) return vec3(0);
  float r = length(p), t = fract(atan(p.x, -p.y) / TURN - .5 / HUES) * HUES, unit = r * TURN / HUES, a = (uAt + 1.) / HUES * TURN;
  float d = mix(r, max(abs(p.x), abs(p.y)), uBand.z), near = abs(mod(t + .5 + THIRD / 2., THIRD) - THIRD / 2.);
  vec3 c = mix(full(floor(t)), vec3(30, 30, 40) / 255., cut(t, uLeft + 1., 255. - uLeft, unit));
  if (uBand.z == 0.) c = mix(c, vec3(1), max(cut(t, uAt, 1., unit), cut(t, uHot, 1., unit)));
  c = mix(c, vec3(18, 18, 26) / 255., max(0., uBand.z * 2. - 1.));
  float line = uAt < 0. || uBand.z > 0. || r > uBand.y + 1. || dot(p, vec2(sin(a), -cos(a))) < 0. ? 0. : cover(4. - abs(dot(p, vec2(cos(a), sin(a)))));
  return mix(uFill * line, c, cover(uBand.x - d) * cover(d - uBand.y) * cover((uSpread * THIRD / 2. + .5 - near) * unit));
}`

export function setRing({ gl, at: spot }: ReturnType<typeof program>, { outer, band, spread, tone, at, left, hot, close, first, fill }: Ring) {
  const wide = outer + (128 - outer) * close
  gl.uniform1f(spot('uSpread'), spread)
  gl.uniform3f(spot('uBand'), wide, wide - (band + (12 - band) * close), close)
  gl.uniform3f(spot('uFill'), fill[0] / 255, fill[1] / 255, fill[2] / 255)
  gl.uniform2f(spot('uTint'), 1 + (first[1] / 100 - 1) * tone, 0.5 + (first[2] / 100 - 0.5) * tone)
  gl.uniform1f(spot('uAt'), at)
  gl.uniform1f(spot('uLeft'), left)
  gl.uniform1f(spot('uHot'), hot)
}
