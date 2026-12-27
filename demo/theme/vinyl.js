DEMO.themes.push({
  name: 'Vinyl',
  bg: '#100e14', text: '#f4ede4', dim: '#a59cab', off: '#6d6476', line: '#332c3b', accent: '#f0876b',
  tint: [1.05, 0.95, 1.15],
  ramp: ['#100e14', '#16131b', '#1e1a24', '#29232f', '#382f3d', '#4d404f'],
  glsl: `
vec3 scene(vec2 p) {
  vec2 c = uBoard.xy + uBoard.zw * .5, q = p - c;
  float d = length(q), a = atan(q.y, q.x), R = uRes.y * .82;
  if (d > R) return ramp(.05 + noise(p * .02) * .12, p);
  if (d > R - 2.) return uRamp[4];
  float g = floor(d / 2.), groove = hash(vec2(g, 4.)), gap = step(.93, hash(vec2(floor(d / 11.), 9.))) * step(mod(d, 11.), 3.);
  float wob = (noise(vec2(d * .09, 2.)) - .5) * .35, t = uTime * .16;
  float sheen = pow(abs(cos(a - t + wob)), 16.) + pow(abs(cos(a - t * 1. + 1.1 + wob)), 40.) * .55;
  float v = .1 + groove * .16 + sheen * (.3 + groove * .55) * (.45 + .55 * d / R);
  if (gap > 0.) v = .02 + sheen * .2;
  vec3 col = ramp(v, p);
  float tint = pow(abs(cos(a - t + wob + .16)), 60.) * (.12 + groove * .3);
  return mix(col, uAccent, floor(tint * 8. + bayer(p) * .7) / 8. * .6);
}`,
})
