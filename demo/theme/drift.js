DEMO.themes.push({
  name: 'Drift',
  bg: '#1d1426', text: '#f8ecd4', dim: '#b09cb4', off: '#7a6684', line: '#463553', accent: '#ffb04a',
  tint: [1.2, 0.85, 1.4],
  ramp: ['#1d1426', '#241a2f', '#2c2039', '#342643', '#3d2c4d', '#473358'],
  glsl: `
vec3 tone(float k) {
  return k < .17 ? vec3(.94, .31, .47) : k < .34 ? vec3(.97, .59, .09) : k < .5 ? vec3(.98, .76, .17) : k < .67 ? vec3(.19, .88, .73) : k < .84 ? vec3(.3, .61, .9) : vec3(.66, .52, .75);
}
vec3 scene(vec2 p) {
  vec2 c = uBoard.xy + uBoard.zw * .5;
  vec3 col = ramp(.72 - length((p - c) / uRes) * .95 + noise(p * .012 + uTime * .02) * .16, p);
  for (int i = 0; i < 3; i++) {
    float f = float(i), S = 58. - f * 12.;
    vec2 q = p + vec2(sin(uTime * .05 + f) * 14. + f * 31., uTime * (3.4 - f)), id = floor(q / S);
    float r = hash(id + f * 17.), k = hash(id.yx + 5. + f * 9.);
    if (r > .62) continue;
    float n = floor(9. - f * 2.5 + k * 5.);
    vec2 a = floor(q - id * S - floor(vec2(hash(id + 3.), hash(id + 8.)) * (S - n - 2.)) - 1.);
    if (a.x < 0. || a.y < 0. || a.x >= n || a.y >= n) continue;
    float life = .5 + .5 * sin(uTime * (.18 + k * .2) + r * 40.), edge = min(min(a.x, a.y), min(n - 1. - a.x, n - 1. - a.y));
    vec3 ink = tone(hash(id + 11.));
    float part = r < .3 ? .3 : edge < 1. ? .42 : 0.;
    if (r >= .3 && edge < 1.) {
      float P = 4. * (n - 1.), at = a.y == 0. ? a.x : a.x == n - 1. ? n - 1. + a.y : a.y == n - 1. ? 3. * (n - 1.) - a.x : P - a.y;
      float d = mod(floor(fract(uTime / 5. + k) * P) - at, P);
      if (d < 7.) part = .95 - d * .08;
    }
    col = mix(col, ink, floor(part * life * (1. - f * .22) * 10.) / 10.);
  }
  return col;
}`,
})
