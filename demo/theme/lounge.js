DEMO.themes.push({
  name: 'Lounge smoke',
  bg: '#17090d', text: '#f8e8d0', dim: '#bd9a8d', off: '#85605a', line: '#45202a', accent: '#eeb05c',
  tint: [1.5, 0.85, 0.95],
  ramp: ['#17090d', '#210d13', '#2e131a', '#3f1b22', '#57282d', '#783c3b'],
  glsl: `
vec3 scene(vec2 p) {
  vec2 c = uBoard.xy + uBoard.zw * .5, q = p / uRes.y;
  float t = uTime * .045;
  vec2 warp = vec2(fbm(q * 2.2 + vec2(t, t * 1.6)), fbm(q * 2.2 + vec2(5. - t, t * 1.9 + 3.)));
  float smoke = fbm(q * vec2(2.6, 1.7) + warp * 2.1 + vec2(0., t * 2.6));
  smoke = smoothstep(.34, .78, smoke);
  float spread = 18. + p.y * .52, cone = 1. - smoothstep(spread * .55, spread * 1.5, abs(p.x - c.x));
  float fall = 1. - p.y / uRes.y * .45, side = 1. - smoothstep(.2, 1.1, length((p - c) / uRes.yy));
  return ramp(smoke * (.32 + cone * fall * .62) + cone * fall * .2 + side * .1, p);
}`,
})
