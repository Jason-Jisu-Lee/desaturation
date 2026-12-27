DEMO.themes.push({
  name: 'Moonlight',
  bg: '#12122a', text: '#fbf1e6', dim: '#aea6c8', off: '#6f6a94', line: '#322f58', accent: '#ffc79a',
  tint: [1, 0.95, 1.5],
  ramp: ['#12122a', '#191938', '#232149', '#352c5c', '#51396c', '#79507a'],
  glsl: `
vec3 scene(vec2 p) {
  float h = floor(uRes.y * .7), mx = floor(uRes.x * .13), my = floor(uRes.y * .33), r = floor(uRes.y * .085);
  vec2 m = p - vec2(mx, my);
  if (p.y < h) {
    float v = p.y / h, glow = exp(-length(m) / (r * 2.4)) * .55;
    float cloud = fbm(vec2(p.x * .011 + uTime * .025, p.y * .06)), band = smoothstep(.5, .72, cloud) * smoothstep(.25, .85, v);
    vec3 col = ramp(pow(v, 2.2) * .85 + glow + band * .22, p);
    float d = length(m + .5), s = hash(p);
    if (d < r) {
      float sea = noise(m * .16 + 4.);
      col = band > .55 ? uRamp[5] : mix(uAccent, vec3(1., .95, .86), sea > .6 || d > r - 1.5 ? .25 : .75);
    } else if (s > .9972 && v < .75 && band < .2) col = mix(col, vec3(1., .95, .9), .25 + .5 * step(.35, fract(uTime * .13 + s * 900.)));
    return col;
  }
  float y = p.y - h, k = y / (uRes.y - h), row = floor(y / (1. + floor(k * 3.)));
  vec3 col = ramp((1. - k) * .5 + noise(vec2(p.x * .035 + sin(row) * 9., row * .7 - uTime * .35)) * .26 - .06, p);
  float w = r * (.35 + k * 1.5) * (.35 + noise(vec2(row * .9, uTime * .8 + row * .2))), sway = (noise(vec2(row * .6 + 20., uTime * .6)) - .5) * (4. + k * 26.);
  float broken = noise(vec2(p.x * .11 + row * 3., uTime * .7 + row));
  if (abs(p.x - mx + sway) < w && broken > .32) col = mix(col, uAccent, k < .08 ? .75 : .62 - k * .34);
  float far = noise(vec2(p.x * .09 + row * 7., row * 1.3 + uTime * .25));
  if (far > .86) col = uRamp[5];
  if (y < 1.) col = uRamp[5];
  return col;
}`,
})
