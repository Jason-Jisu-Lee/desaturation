export const noise = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i, u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), u.x), u.y);
}
float cloud(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 19.) * .15; }
float grain(ivec2 g) {
  int a = (g.x ^ g.y) & 3, y = g.y & 3;
  return (float((a & 1) << 3 | (y & 1) << 2 | a & 2 | y >> 1) + .5) / 16.;
}
float step5(float v, ivec2 g) { return floor(v * 12. + grain(g)) / 12.; }
float around(vec2 c, float r) {
  return fract(abs(c.y) >= abs(c.x) ? c.y < 0. ? c.x / r / 8. : .5 - c.x / r / 8. : c.x > 0. ? .25 + c.y / r / 8. : .75 - c.y / r / 8.);
}
`
