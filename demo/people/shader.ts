import { shared } from '../big/shader'
import { PARTS } from './parts'

const pick = (name: keyof typeof PARTS) => PARTS[name][0]

export const UNIT = 100, GROW = 0.8, FIRST = 0.5

export const count = shared(GROW, FIRST) + `
uniform ivec2 uFrom;
out uvec4 o;
void main() {
  ivec2 corner = uFrom + ivec2(gl_FragCoord.xy) * 8;
  uint all = 0u;
  for (int k = 0; k < 64; k++) if (born(corner + ivec2(k & 7, k >> 3)) <= uNow) all++;
  o = uvec4(all, 0, 0, 0);
}`

export const draw = shared(GROW, FIRST) + `
uniform sampler2D uFaces;
uniform vec2 uOrigin, uMouse;
uniform vec3 uTap;
uniform float uCell, uH, uTime;
uniform int uSamples;
out vec4 o;
uint mixed(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
int roll(uint i, uint k, int n) { return int(mixed(i * 32u + k) % uint(n)); }
float some(uint i, uint k) { return float(mixed(i * 32u + k) >> 8) / 16777216.; }
const vec3 SKIN[7] = vec3[7](vec3(.98, .80, .68), vec3(.93, .71, .56), vec3(.84, .60, .43), vec3(.73, .49, .33), vec3(.58, .37, .25), vec3(.44, .28, .20), vec3(.32, .20, .15));
const vec3 HAIR[7] = vec3[7](vec3(.16, .13, .15), vec3(.27, .18, .14), vec3(.44, .28, .18), vec3(.62, .30, .16), vec3(.85, .65, .36), vec3(.20, .17, .24), vec3(.74, .74, .78));
const vec3 WEAR[8] = vec3[8](vec3(.34, .38, .52), vec3(.62, .30, .30), vec3(.30, .46, .40), vec3(.74, .70, .62), vec3(.24, .24, .30), vec3(.66, .52, .28), vec3(.46, .34, .54), vec3(.40, .52, .66));
const vec3 IRIS[4] = vec3[4](vec3(.30, .18, .10), vec3(.20, .36, .46), vec3(.24, .38, .24), vec3(.16, .10, .08));
vec4 bit(int part, ivec2 p) { return p.x < 0 || p.y < 0 || p.x > 95 || p.y > 95 ? vec4(0.) : texelFetch(uFaces, ivec2(part & 7, part >> 3) * 96 + p, 0); }
vec3 glow(uvec4 c) {
  float s = float(c.g) / 100., l = float(c.b) / 100., a = s * min(l, 1. - l);
  vec3 k = mod(vec3(0., 8., 4.) + float(c.r) * .046875, 12.);
  return l - a * max(vec3(-1.), min(min(k - 3., 9. - k), vec3(1.)));
}
vec3 person(ivec2 cell, vec2 q, vec3 color, float age) {
  uint i = uint(cell.y * uSide + cell.x);
  ivec2 p = ivec2(floor(q * ${UNIT}.)) - 2;
  ivec2 side = min(p, 95 - p);
  if (min(side.x, side.y) < 0 || side.x + side.y < 2) return vec3(.018, .018, .024);
  bool flip = roll(i, 11u, 2) == 1, knows = age >= 0.;
  if (flip) p.x = 95 - p.x;
  float most = max(color.r, max(color.g, color.b)), t = uTime + some(i, 12u) * 60., start = knows ? smoothstep(0., .12, age) : 0.;
  vec3 tint = mix(vec3(1.), color / max(most, .04), .86);
  float power = .82 + .5 * most + .03 * sin(t * 2.7) * (1. - start);
  if (knows) power = mix(power, .94, smoothstep(.2, 1.2, age)) * (age < .5 && fract(age * 9.) < .5 ? .35 : 1.);
  int style = roll(i, 1u, ${PARTS.fronts[1]}), old = 16 + min(roll(i, 13u, 69), roll(i, 23u, 69)), room = roll(i, 0u, ${PARTS.rooms[1]});
  bool wrap = style == 10 || style == 13, short_ = style < 2 || style > 4 && style < 9 || style == 11 || style == 13;
  ivec2 bob = ivec2(knows ? 0 : int(round(1.4 * sin(t * .31))), sin(t * 1.5) > .2 ? 1 : 0), h = p - bob, b = p - ivec2(0, bob.y);
  vec2 look = knows ? clamp((uMouse - (vec2(cell) + vec2(.5, .44))) * 3.2, vec2(-1.6, -1.), vec2(1.6, 1.)) : vec2(round(1.5 * (abs(fract(t * .21) * 2. - 1.) * 2. - 1.)), fract(t * .07) < .2 ? 1. : 0.);
  if (flip) look.x = -look.x;
  bool shut = fract(t * (.13 + .1 * some(i, 14u))) < .022 || uTap.xy == vec2(cell) && uTime - uTap.z < .14;
  vec4 s = bit(${pick('rooms')} + room, p), n;
  #define OVER(part, at) n = bit(part, at); if (n.a > 0.) s = n;
  OVER(${pick('backs')} + style, h)
  OVER(${pick('heads')} + roll(i, 2u, 4), h)
  OVER(${pick('bodies')} + roll(i, 3u, ${PARTS.bodies[1]}), b)
  OVER(${pick('mouths')} + (knows && age > .25 ? 2 : roll(i, 4u, 4)), h)
  if (short_ && old > 19 && some(i, 5u) < .42) { OVER(${pick('beards')} + roll(i, 6u, 3), h) }
  OVER(${pick('eyes')} + (shut ? 2 : knows ? 1 : 0), h)
  OVER(${pick('brows')} + roll(i, 7u, 3), h + ivec2(0, knows ? 1 : 0))
  if (some(i, 8u) < .3) { OVER(${pick('glasses')} + roll(i, 9u, 2), h) }
  OVER(${pick('fronts')} + style, h)
  int mat = int(s.r * 255. + .5);
  float tone = floor(s.g * 8.) + .5, rim = floor(s.b * 4.) / 3.;
  vec3 skin = SKIN[roll(i, 15u, 7)], wear = WEAR[roll(i, 16u, 8)], hair = old > 57 ? HAIR[6] : HAIR[roll(i, 17u, 6)], base = skin;
  vec3 warm = room == 2 || room == 5 || room == 3 ? vec3(1., .62, .30) : vec3(.34, .46, .92), rgb;
  float light = pow(tone / 8., 1.2);
  if (mat == 7) rgb = vec3(.15, .16, .235) * (.25 + 1.3 * tone / 8.) + warm * rim * vec3(.24, .20, .2) + tint * power * .035 * tone / 8.;
  else if (mat == 8) rgb = vec3(1., .74, .42) * (.2 + tone / 8.);
  else if (mat == 13) rgb = vec3(.07, .09, .19) * (.4 + tone / 4.);
  else {
    if (mat == 2) base = hair;
    else if (mat == 3) base = wear;
    else if (mat == 4) base = skin * vec3(.92, .60, .58);
    else if (mat == 5) base = vec3(.96);
    else if (mat == 6) base = vec3(.10, .07, .08);
    else if (mat == 9) base = vec3(.13);
    else if (mat == 11) base = WEAR[roll(i, 18u, 8)] * 1.1;
    else if (mat == 12) base = vec3(.80, .79, .76);
    if (mat == 5 && h.y < 50) {
      vec2 e = vec2(h) - vec2(h.x < 48 ? 40 : 55, 43) - round(look);
      if (max(abs(e.x), abs(e.y)) < 1.5) base = e == vec2(0.) ? vec3(.02) : IRIS[roll(i, 19u, 4)] * 1.3;
      if (e == vec2(-1., -1.)) mat = 10;
    }
    rgb = base * (tint * power * light * 1.6 + vec3(.055, .07, .13)) + (base * .6 + .1) * warm * rim * .55;
    if (mat == 10) rgb = tint * (.55 + .5 * power);
  }
  if (knows) rgb = mix(rgb, vec3(dot(rgb, vec3(.299, .587, .114))) * vec3(.97, .99, 1.04), smoothstep(.15, 1.5, age));
  return rgb;
}
vec3 face(vec2 q) {
  ivec2 p = ivec2(q);
  vec3 color = glow(texelFetch(uColors, ivec2(texelFetch(uPic, p, 0).r, 0), 0));
  float age = uNow - born(p), near = smoothstep(14., 44., uCell), lit = dot(color, vec3(.299, .587, .114));
  vec3 flat_ = age < 0. ? color : mix(mix(color, vec3(lit * .62), smoothstep(0., 1.2, age)), vec3(1.), .55 * max(0., 1. - age / .35));
  return near > 0. ? mix(flat_, person(p, fract(q), color, age), near) : flat_;
}
void main() {
  vec2 f = vec2(gl_FragCoord.x, uH - gl_FragCoord.y) - uOrigin;
  o = vec4(0.);
  for (int k = 0; k < uSamples * uSamples; k++) {
    vec2 q = (f - .5 + (vec2(k % uSamples, k / uSamples) + .5) / float(uSamples)) / uCell;
    if (q.x >= 0. && q.y >= 0. && q.x < float(uSide) && q.y < float(uSide)) o += vec4(face(q), 1.);
  }
  o /= float(uSamples * uSamples);
}`
