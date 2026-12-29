export const shader = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uPic, uState, uStamp;
uniform ivec2 uOrigin, uSize;
uniform int uCell, uH, uRing, uBlock, uBlocks, uCap;
uniform vec3 uInk[5];
uniform float uBeam, uTail;
out vec4 o;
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
  float part = min(1., float(st.a) / 200.), glow = kind == 1 ? 1. : kind == 2 ? .4 : .4 + .6 * part, turned = float(st.g * 256 + st.b) / 65536.;
  if (s.r == 1) {
    float a = float(s.g - 128) / 127.;
    o = vec4(a < 0. ? mix(face, vec3(.05, .04, .12), -a * (1.25 - .75 * dot(face, vec3(.299, .587, .114)))) : face, 1.);
  } else o = vec4(uInk[s.r - 2], 1.);
  if (uBeam == 0. || s.a == 0 || uRing == 0 || kind == 0 || kind == 3) return;
  float at = turned * float(uRing);
  int d = int(mod(floor(at) - float(s.b + 256 * (s.a - 1)) + float(uRing), float(uRing))), size = uBlock;
  int full = max(size * uBlocks, int(float(uRing) * uTail)), tail = kind == 4 ? (part < .5 ? 0 : size) : kind == 5 ? size : max(kind == 1 ? 0 : size, int(float(full) * part));
  if (d >= uRing - uCap) o.rgb = mix(o.rgb, uInk[0], uBeam);
  if (d >= tail) return;
  float k = floor(float(max(0, d - size)) / float(max(1, full - size)) * 24.) / 24., power = max(face.r, max(face.g, face.b));
  vec3 own = power > .02 ? face / power : vec3(1.), grey = vec3(dot(own, vec3(.333)));
  vec3 b = mix(vec3(1.), mix(own, grey, min(1., k * 1.6)), min(1., .45 + k * 2.));
  o.rgb = mix(o.rgb, mix(uInk[0], d < size || st.a == 255 ? vec3(1.) : b, glow * (st.a == 255 ? 1. : 1. - k * .75)), uBeam);
}`
