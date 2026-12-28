export const shader = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uPic, uState, uStamp;
uniform ivec2 uOrigin, uSize;
uniform int uCell, uH, uRing, uBlock, uBlocks, uCap, uBeams;
uniform float uTime;
uniform vec3 uInk[5];
out vec4 o;
vec3 wheel(float h, float l) {
  vec3 k = mod(vec3(0., 8., 4.) + h / 30., 12.);
  return l - min(l, 1. - l) * clamp(min(k - 3., 9. - k), -1., 1.);
}
void main() {
  ivec2 f = ivec2(int(gl_FragCoord.x), uH - 1 - int(gl_FragCoord.y)) - uOrigin;
  ivec2 cell = ivec2(floor(vec2(f) / float(uCell)));
  o = vec4(0.);
  if (cell.x < 0 || cell.y < 0 || cell.x >= uSize.x || cell.y >= uSize.y) return;
  ivec2 p = f - cell * uCell;
  ivec4 st = ivec4(texelFetch(uState, cell, 0) * 255. + .5);
  int kind = st.r;
  ivec4 s = ivec4(texelFetch(uStamp, ivec2(p.x + (kind == 3 ? uCell : 0), p.y), 0) * 255. + .5);
  if (s.r == 0) return;
  vec3 face = texelFetch(uPic, cell, 0).rgb;
  if (s.r == 1) {
    float a = float(s.g - 128) / 127.;
    o = vec4(a < 0. ? mix(face, vec3(.05, .04, .12), -a * (1.25 - .75 * dot(face, vec3(.299, .587, .114)))) : face, 1.);
  } else o = vec4(uInk[s.r - 2], 1.);
  if (s.a == 0 || uRing == 0 || kind == 0 || kind == 3) return;
  float span = float(uRing) / float(uBeams), at = float(st.g * 256 + st.b) / 65536. * float(uRing);
  int d = int(mod(floor(at) - float(s.b + 256 * (s.a - 1)) + float(uRing), span)), size = max(1, min(uBlock, int(span * .72 / float(uBlocks))));
  float held = st.a > 0 && st.a <= 100 ? float(st.a) / 100. : 0., grown = st.a > 100 && st.a <= 200 ? float(st.a - 100) / 100. : 1.;
  int live = kind == 4 ? int(held + .5) : max(1, int(ceil(float(uBlocks) * (held > 0. ? 1. - held : grown))));
  if (d >= int(span) - uCap) o = vec4(uInk[0], 1.);
  if (d >= size * live) return;
  int i = d / size * 8 / uBlocks;
  float[8] hue = float[8](0., 345., 30., 60., 140., 190., 225., 280.);
  float[8] part = float[8](1., 1., .85, .7, .55, .4, .26, .14);
  vec3 b = i == 0 || st.a == 255 ? vec3(1.) : wheel(mod(hue[i] + uTime * 90., 360.), i == 1 || i > 5 ? .66 : .6);
  o = vec4(mix(uInk[0], b, part[i] * (kind == 2 ? .4 : held > 0. ? .4 + .6 * held : 1.)), 1.);
}`
