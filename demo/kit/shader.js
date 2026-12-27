DEMO.shader = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uPic, uState, uStamp;
uniform ivec2 uOrigin, uSize;
uniform int uCell, uQ, uH, uRing, uBlock, uBlocks, uCap, uBeam;
uniform float uTime;
uniform vec3 uInk[8];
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
  ivec2 p = (f - cell * uCell) / uQ;
  vec4 st = texelFetch(uState, cell, 0);
  int kind = int(st.r * 255. + .5);
  ivec4 s = ivec4(texelFetch(uStamp, ivec2(p.x + (kind == 3 ? uCell / uQ : 0), p.y), 0) * 255. + .5);
  if (s.r == 0) return;
  vec3 face = texelFetch(uPic, cell, 0).rgb;
  float lum = dot(face, vec3(.299, .587, .114));
  if (s.r == 1 || s.r > 250) {
    float a = float(s.g - 128) / 127.;
    bool lx = cell.x == uSize.x - 1, ly = cell.y == uSize.y - 1;
    if (s.r > 250) a = lum < .3 ? abs(a) : -abs(a);
    if (s.r == 253 && lx || s.r == 254 && ly || s.r == 252 && lx && ly) a = 0.;
    o = vec4(s.r > 251 && a != 0. && lum < .05 ? uInk[1] : a > 0. ? mix(face, vec3(1., .97, .88), a * (.25 + .75 * lum)) : mix(face, vec3(.05, .04, .12), -a * (1.25 - .75 * lum)), 1.);
  } else o = vec4(uInk[s.r - 2], 1.);
  int hi = s.a & 127;
  if (hi == 0 || uRing == 0 || uBeam == 0 || kind == 3 || kind == 0 && uBeam == 1) return;
  int head = int(fract((kind == 2 ? 0. : uTime / 1.5) + st.g) * float(uRing));
  int d = (head - s.b - 256 * (hi - 1) + uRing) % uRing;
  if (d >= uRing - uCap) o = vec4(uInk[0], 1.);
  if (d >= uBlock * uBlocks) return;
  int i = d / uBlock * 8 / uBlocks;
  float[8] hue = float[8](0., 345., 30., 60., 140., 190., 225., 280.);
  float[8] part = float[8](1., 1., .85, .7, .55, .4, .26, .14);
  vec3 b = i == 0 ? vec3(1.) : wheel(mod(hue[i] + (uQ > 1 ? floor(uTime * 3.) * 30. : uTime * 90.), 360.), i == 1 || i > 5 ? .66 : .6);
  o = vec4(i == 0 && s.a > 127 && lum > .5 ? uInk[0] : mix(uInk[0], b, part[i] * (kind == 2 ? .4 : 1.)), 1.);
}`
