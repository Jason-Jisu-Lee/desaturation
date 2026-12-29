export const shader = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uPic, uState, uStamp;
uniform ivec2 uOrigin, uSize;
uniform int uSign, uEdge, uFace, uCell, uH, uRing, uBlock, uBlocks, uCap;
uniform vec3 uInk[5];
uniform float uBeam, uTail;
out vec4 o;
float speck(ivec2 q, ivec2 cell, int seed) {
  uvec3 v = uvec3(q + cell * 37, seed) * uvec3(1597334677u, 3812015801u, 2798796415u);
  uint h = v.x ^ v.y ^ v.z;
  h = (h ^ (h >> 15)) * 2246822519u;
  return float((h ^ (h >> 13)) & 1023u) / 1023.;
}
void main() {
  ivec2 f = ivec2(int(gl_FragCoord.x), uH - 1 - int(gl_FragCoord.y)) - uOrigin;
  ivec2 cell = ivec2(floor(vec2(f) / float(uCell)));
  o = vec4(0.);
  if (cell.x < 0 || cell.y < 0 || cell.x >= uSize.x || cell.y >= uSize.y) return;
  ivec2 p = f - cell * uCell;
  ivec4 st = ivec4(texelFetch(uState, cell, 0) * 255. + .5);
  int kind = st.r & 7;
  bool own = (st.r & 8) > 0 && kind != 3;
  ivec4 s = ivec4(texelFetch(uStamp, ivec2(p.x + (kind == 3 ? uCell : 0), p.y), 0) * 255. + .5);
  if (s.r == 0) return;
  vec3 face = texelFetch(uPic, cell, 0).rgb;
  float part = min(1., float(st.a) / 200.), glow = kind == 1 ? 1. : kind == 2 ? .4 : .4 + .6 * part, turned = float(st.g * 256 + st.b) / 65536.;
  if (s.r == 1) {
    float a = float(s.g - 128) / 127.;
    o = vec4(a < 0. ? mix(face, vec3(.05, .04, .12), -a * (1.25 - .75 * dot(face, vec3(.299, .587, .114)))) : face, 1.);
  } else o = vec4(uInk[s.r - 2], 1.);
  vec3 mark = dot(face, vec3(.299, .587, .114)) > .6 ? vec3(0.) : vec3(1.);
  if (own && uCell >= 12) {
    ivec2 q = p - uEdge;
    int u = max(2, uCell / 32), in1 = u + u / 2;
    ivec2 k = ivec2(uFace - 1 - q.x, q.y) - in1;
    if (uSign == 1 && k.x >= 0 && k.y >= 0 && k.x < u && k.y < u) o.rgb = mix(face, mark, .4);
    if (uSign == 2 && s.r != 1 && s.a != 0) o.rgb = mix(o.rgb, face, .4);
    if (uSign == 3 && s.r == 1 && speck(q / u, cell, st.r >> 4) < .1) o.rgb = mix(o.rgb, mark, .1);
  }
  if (uBeam == 0. || s.a == 0 || uRing == 0 || kind == 0 || kind == 3) return;
  float at = turned * float(uRing);
  int d = int(mod(floor(at) - float(s.b + 256 * (s.a - 1)) + float(uRing), float(uRing))), size = uBlock;
  int full = max(size * uBlocks, int(float(uRing) * uTail)), tail = kind == 4 ? (part < .5 ? 0 : size) : kind == 5 ? size : max(kind == 1 ? 0 : size, int(float(full) * part));
  if (d >= uRing - uCap) o.rgb = mix(o.rgb, uInk[0], uBeam);
  if (d >= tail) return;
  float k = floor(float(max(0, d - size)) / float(max(1, full - size)) * 24.) / 24., power = max(face.r, max(face.g, face.b));
  vec3 pure = power > .02 ? face / power : vec3(1.), grey = vec3(dot(pure, vec3(.333)));
  vec3 b = mix(vec3(1.), mix(pure, grey, min(1., k * 1.6)), min(1., .45 + k * 2.));
  o.rgb = mix(o.rgb, mix(uInk[0], d < size || st.a == 255 ? vec3(1.) : b, glow * (st.a == 255 ? 1. : 1. - k * .75)), uBeam);
}`
