import type { program } from '../gl/program'

const RIM = [1, 0.8, 1.9], POP = 0.34

const spring = (k: number) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2

export type Light = { x: number, y: number, lit: boolean, pop: number, near: boolean }

export type Shape = { r: number, glow: number, rim: number }

export const lights = `
uniform vec4 uLight[3];
uniform float uRim[3], uGlow, uThick;
uniform int uCount;

vec3 lights(vec2 p, vec3 under) {
  vec3 own = vec3(0), rim = vec3(0), glow = vec3(0);
  float white = 0.;
  for (int i = 0; i < uCount; i++) {
    float d = length(p - uLight[i].xy), size = uLight[i].z, on = cover(size - d);
    if (uRim[i] > 0.) rim[i] = uRim[i] * on * cover(d - size + uThick);
    else {
      own[i] = on;
      white = max(white, on * uLight[i].w);
      float k = clamp(1. - (d - size) / uGlow, 0., 1.);
      glow[i] = k * k * .42;
    }
  }
  vec3 c = max(max(own + glow * (1. - max(own.r, max(own.g, own.b))), rim), white);
  return c == vec3(0) ? under : c;
}`

export function setLights({ gl, at }: ReturnType<typeof program>, list: Light[], { r, glow, rim }: Shape, idle: number) {
  gl.uniform1i(at('uCount'), list.length)
  if (!list.length) return
  gl.uniform4fv(at('uLight'), list.flatMap(({ x, y, lit, pop }) => {
    const k = Math.min(1, pop / POP)
    return [x, y, lit ? r * (0.3 + 0.7 * spring(k)) : r, (1 - k) ** 2]
  }))
  gl.uniform1fv(at('uRim'), list.map(({ lit, near }, i) => lit ? 0 : Math.min(1, (near ? 0.75 : idle) * RIM[i])))
  gl.uniform1f(at('uGlow'), glow)
  gl.uniform1f(at('uThick'), rim)
}
