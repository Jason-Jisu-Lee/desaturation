export const flow = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec4 uBoard;
uniform float uTime;
uniform vec3 uRamp[6];
out vec4 o;
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float bayer(vec2 p) {
  float v = 0., k = .5;
  for (int i = 0; i < 3; i++) {
    vec2 b = mod(floor(p / exp2(float(i))), 2.);
    v += (b.x + b.y == 1. ? b.x > .5 ? .5 : .75 : b.x > .5 ? .25 : 0.) * k;
    k *= .25;
  }
  return clamp(v * 1.5, 0., .98);
}
void main() {
  vec2 p = floor(vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y)), c = uBoard.xy + uBoard.zw * .5;
  float t = uTime, v = .72 - length((p - c) / uRes) * .95;
  v += (noise(p * .011 + vec2(t * .07, t * .03) + noise(p * .009 - t * .05) * 2.2) - .4) * .38;
  o = vec4(uRamp[int(clamp(floor(v * 5. + bayer(p)), 0., 5.))], 1.);
}`
