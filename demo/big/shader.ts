import { FIELD, FIRST, GROW, PARTS, WAVES } from './spread'

export const shared = (grow: number, first: number) => `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp usampler2D;
uniform usampler2D uPic, uColors, uPoke;
uniform sampler2D uNoise;
uniform vec3 uWave[${WAVES}], uPart[${PARTS}];
uniform vec2 uPace[${PARTS}];
uniform int uWaves, uParts, uSide;
uniform float uNow, uLaps;
float spot(ivec2 p) { return texelFetch(uNoise, p & 255, 0).r; }
float born(ivec2 p) {
  float bend = .45 + 1.1 * (.45 * texture(uNoise, (vec2(p) + .5) / ${FIELD * 256}.).r + .2 * spot(p >> 6) + .2 * spot(p >> 3) + .15 * spot(p)), best = 1e9;
  for (int i = 0; i < uWaves; i++) best = min(best, uWave[i].z + log(1. + length(vec2(p) - uWave[i].xy) * bend * ${grow / first}) / ${grow});
  return best;
}
float cost(float laps) {
  int k = uParts - 1;
  while (k > 0 && laps < uPart[k].y) k--;
  return uPart[k].z + (laps - uPart[k].y) * uPace[k].y;
}
uint left(ivec2 p, uvec4 c, float at) {
  uint worth = (c.b * 101u + c.g) * 256u + c.r, i = uint(p.y * uSide + p.x);
  float gone = 0.;
  if (at <= uNow) {
    int k = uParts - 1;
    while (k > 0 && at < uPart[k].x) k--;
    float from = uPart[k].y + (at - uPart[k].x) * uPace[k].x, n = floor(uLaps - from);
    gone = k == uParts - 1 ? n * uPace[k].y : floor(cost(from + n) - cost(from) + .5);
  }
  uvec4 poke = texelFetch(uPoke, ivec2(i & 255u, i >> 8 & 255u), 0);
  if (poke.r == i + 1u) gone += float(poke.g);
  return gone >= float(worth) ? 0u : worth - uint(max(0., gone));
}`

export const sum = shared(GROW, FIRST) + `
uniform ivec2 uFrom;
out uvec4 o;
void main() {
  ivec2 corner = uFrom + ivec2(gl_FragCoord.xy) * 8;
  uint all = 0u;
  for (int k = 0; k < 64; k++) {
    ivec2 p = corner + ivec2(k & 7, k >> 3);
    uvec4 c = texelFetch(uColors, ivec2(texelFetch(uPic, p, 0).r, 0), 0);
    all += (c.b * 101u + c.g) * 256u + c.r - left(p, c, born(p));
  }
  o = uvec4(all, 0, 0, 0);
}`

export const draw = shared(GROW, FIRST) + `
uniform sampler2D uStamp;
uniform vec2 uOrigin;
uniform float uCell, uH, uHeld, uGrey;
uniform int uSamples, uWell;
uniform vec3 uInk[5];
out vec4 o;
vec3 face(ivec2 p) {
  uvec4 c = texelFetch(uColors, ivec2(texelFetch(uPic, p, 0).r, 0), 0);
  float at = born(p);
  uint w = left(p, c, at);
  if (w == 0u) return vec3(0.);
  float h = float(w & 255u), s = float((w >> 8) % 101u), l = float((w >> 8) / 101u) / 100.;
  h += (mod(float(c.r) - h + 384., 256.) - 128.) * uHeld;
  s = mix(s, float(c.g), uGrey) / 100.;
  vec3 k = mod(vec3(0., 8., 4.) + h * .046875, 12.);
  float a = s * min(l, 1. - l), age = uNow - at;
  vec3 rgb = l - a * max(vec3(-1.), min(min(k - 3., 9. - k), vec3(1.)));
  return age >= 0. && age < .3 ? mix(rgb, vec3(1.), .3 * (1. - age / .3)) : rgb;
}
void main() {
  vec2 f = vec2(gl_FragCoord.x, uH - gl_FragCoord.y) - uOrigin;
  o = vec4(0.);
  if (uWell > 0) {
    ivec2 q = ivec2(floor(f)), cell = ivec2(floor(vec2(q) / float(uWell)));
    if (q.x < 0 || q.y < 0 || cell.x >= uSide || cell.y >= uSide) return;
    vec3 rgb = face(cell);
    ivec2 p = q - cell * uWell;
    ivec4 s = ivec4(texelFetch(uStamp, ivec2(p.x + (rgb == vec3(0.) ? uWell : 0), p.y), 0) * 255. + .5);
    if (s.r == 0) return;
    float a = float(s.g - 128) / 127.;
    o = vec4(s.r > 1 ? uInk[s.r - 2] : a < 0. ? mix(rgb, vec3(.05, .04, .12), -a * (1.25 - .75 * dot(rgb, vec3(.299, .587, .114)))) : rgb, 1.);
    return;
  }
  for (int i = 0; i < uSamples * uSamples; i++) {
    vec2 q = (f - .5 + (vec2(i % uSamples, i / uSamples) + .5) / float(uSamples)) / uCell;
    if (q.x >= 0. && q.y >= 0. && q.x < float(uSide) && q.y < float(uSide)) o += vec4(face(ivec2(q)), 1.);
  }
  o /= float(uSamples * uSamples);
}`
