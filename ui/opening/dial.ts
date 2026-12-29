import { program } from '../gl/program'
import { lights, setLights, type Light, type Shape } from './lights'
import { ring, setRing, type Ring } from './ring'

const ink = `#version 300 es
precision highp float;
uniform vec2 uMid;
out vec4 o;

float cover(float d) { return clamp(d + .5, 0., 1.); }
${ring}
${lights}

void main() {
  vec2 p = vec2(gl_FragCoord.x - uMid.x, uMid.y - gl_FragCoord.y);
  o = vec4(lights(p, ring(p)), 1);
}`

export function dial() {
  const el = document.createElement('canvas'), glass = program(el, ink, { alpha: false })
  return {
    el,
    drop: glass.drop,
    size(w: number, h: number) {
      el.width = w
      el.height = h
      glass.gl.uniform2f(glass.at('uMid'), Math.floor(w / 2), h - Math.floor(h / 2))
    },
    draw(wheel: Ring, list: Light[], shape: Shape, idle: number) {
      setRing(glass, wheel)
      setLights(glass, list, shape, idle)
      glass.draw()
    },
  }
}
