DEMO.themes.push({
  name: 'Deco',
  bg: '#071612', text: '#f5eed9', dim: '#95ae9f', off: '#58776a', line: '#1d4036', accent: '#e2bd6b',
  tint: [0.75, 1.15, 1],
  ramp: ['#071612', '#0a1d18', '#0e261f', '#133127', '#193e32', '#214c3e'],
  glsl: `
vec3 scene(vec2 p) {
  vec2 c = uBoard.xy + uBoard.zw * .5;
  float R = 36., H = 18., v = .62 - length((p - c) / uRes) * .7, line = 0., k0 = floor(p.y / H);
  vec3 col = ramp(v, p);
  for (float k = k0 + 2.; k >= k0 - 1.; k--) {
    float off = mod(k, 2.) * R, x = mod(p.x + off, 2. * R) - R + .5, y = p.y + .5 - (k + 1.) * H, d = length(vec2(x, y));
    if (d > R) continue;
    float r = floor(d), a = atan(abs(x), -y);
    line = r == R - 1. ? 1. : r == R - 4. ? .55 : 0.;
    if (r < R - 5. && r > 8. && y < 0.) {
      float s = floor(a / .3927 + .5) * .3927;
      if (abs(sin(a - s)) * d < .55) line = .5;
    }
    if (r == 8. || r < 3.) line = .8;
    break;
  }
  float sweep = fract((p.x + p.y * .6) / (uRes.x * 1.3) - uTime * .035), shine = exp(-pow((sweep - .5) * 7., 2.));
  float glow = (.13 + shine * .36) * (.35 + .65 * smoothstep(20., 60., p.y));
  return mix(col, uAccent, floor((line * glow + bayer(p) * .06 * line) * 14.) / 14.);
}`,
})
