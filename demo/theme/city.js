DEMO.themes.push({
  name: 'City rain',
  bg: '#0c1222', text: '#f1f0e8', dim: '#93a3ba', off: '#5a6d88', line: '#263650', accent: '#f6b765',
  tint: [0.85, 1, 1.4],
  ramp: ['#0c1222', '#111a2f', '#17243d', '#1f304c', '#2a405e', '#3a5674'],
  glsl: `
vec4 tower(vec2 p, float w, float base, float tall, float seed) {
  float id = floor(p.x / w), h = floor(tall * (.35 + .65 * hash(vec2(id, seed)))), x = p.x - id * w, inset = floor(hash(vec2(id, seed + 2.)) * 4.);
  float y = p.y - (base - h);
  if (x < inset || y < 0.) {
    float mast = step(.72, hash(vec2(id, seed + 5.)));
    if (mast > 0. && x == floor((w + inset) * .5) && y > -9.) return vec4(0, 1, 0, y == -9. || y < -8. ? step(.5, fract(uTime * .4 + id * .3)) : 0.);
    return vec4(0);
  }
  vec2 win = vec2(mod(x - inset - 2., 4.), mod(y - 4., 6.)), at = vec2(floor((x - inset - 2.) / 4.) + id * 31., floor((y - 4.) / 6.) + seed * 13.);
  float on = win.x < 2. && win.y < 3. && x > inset + 1. && x < w - 2. && y > 3. ? 1. : 0.;
  float lit = step(.74, hash(at + floor(uTime * .06 + hash(at) * 9.) * .37));
  return vec4(1, 1, on * lit * (hash(at + 2.) > .85 ? .5 : 1.), 0);
}
vec3 scene(vec2 p) {
  float y = p.y / uRes.y;
  vec3 col = ramp(.12 + y * .95 + noise(vec2(p.x * .012 + uTime * .02, y * 4.)) * .2, p);
  vec4 a = tower(p + vec2(9., 0.), 23., uRes.y, uRes.y * .52, 3.), b = tower(p, 34., uRes.y, uRes.y * .34, 8.);
  if (a.y > 0.) {
    col = ramp(.42 + (y - .5) * .5, p);
    if (a.z > 0.) col = mix(col, uAccent, .34);
    if (a.w > 0.) col = vec3(.85, .3, .35);
  }
  if (b.y > 0.) {
    col = ramp(.1, p);
    if (b.z > 0.) col = mix(col, b.z < .9 ? vec3(.45, .85, .85) : uAccent, .78);
    if (b.w > 0.) col = vec3(.95, .35, .4);
  }
  for (int i = 0; i < 3; i++) {
    float f = float(i), W = 7. + f * 4., x = p.x + floor(p.y * .12) + f * 3., id = floor(x / W), s = hash(vec2(id, f + 1.));
    float len = 9. + s * 12., gap = 70. + s * 120., d = mod(p.y - uTime * (150. + s * 90. + f * 40.) + s * 999., gap);
    if (x - id * W == floor(s * W) && d < len) col += vec3(.5, .62, .78) * (.07 + .07 * f) * (d / len);
  }
  return col;
}`,
})
