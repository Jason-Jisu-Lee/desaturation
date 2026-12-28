export const ways = `
vec3 tone(vec4 own, float less, float light) {
  float s = own.g / 255., l = own.b / 255.;
  vec3 k = mod(vec3(0., 8., 4.) + (own.r - less) * 12. / 256., 12.);
  vec3 c = l - s * min(l, 1. - l) * clamp(min(k - 3., 9. - k), -1., 1.);
  return light > 1. ? mix(c, vec3(1.), light - 1.) : c * light;
}
vec3 layers(vec4 own, ivec2 g, vec2 c, float half_, float t, float on) {
  float wide = 4., back = 1. - min(1., t / .15), m = floor(half_ - max(abs(c.x), abs(c.y))) - floor(wide * back * back + .5);
  if (m < 0.) return tone(own, 0., .16);
  float k = floor(m / wide), q = m - k * wide, cut = max(0., (t - .15) / .85), u = around(c, half_), deep = max(0., k - t);
  if (k == 0.) {
    if (u < cut) return tone(own, 0., q == 0. ? .1 : .16);
    if (cut > 0. && u < cut + .025) return tone(own, 0., 1. + on);
    return tone(own, 0., cut > 0. && u < cut + .08 ? 1. + .35 * on : 1.);
  }
  float lip = q == 0. ? (c.y < 0. && abs(c.y) >= abs(c.x) || c.x < 0. && abs(c.x) > abs(c.y) ? .72 : .86) : 1.;
  return tone(own, min(t, k) * uGain + deep * (7. + min(uGain, 8.)), (1. - .075 * deep) * lip);
}
vec3 whirl(vec4 own, ivec2 g, vec2 c, float t, float on) {
  float r = length(c), flow = own.a + t, turn = atan(c.y, c.x) + 2.4 * log(r + .06) + flow * 6.28319;
  float arm = .5 + .5 * sin(3. * turn), foam = cloud(vec2(cos(turn), sin(turn)) * 2.2 + log(r + .06) * 1.7 + 9.);
  float rim = r * (1. + .2 * sin(3. * turn)), edge = rim - 1.75 * sqrt(1. - t);
  if (r < .09) return tone(own, 0., .08);
  float light = step5(.62 + .34 * arm + .3 * (foam - .5), g) * smoothstep(.02, .4, r);
  if (edge > 0. && edge < .07) return tone(own, uGain, 1. + .85 * on);
  if (edge > 0.) return tone(own, uGain + 16. * exp(-edge * 3.) * (1. - t), min(1.12, light + .12));
  return tone(own, 0., light);
}
vec3 siphon(vec4 own, ivec2 g, vec2 c, float t, float on) {
  float r = max(abs(c.x), abs(c.y)), u = around(c, r), line = floor(u * 56.), h = hash(vec2(line, 3.)), flow = own.a + t, edge = r - sqrt(t);
  if (edge < 0.) return tone(own, uGain + 14. * exp(edge * 5.) * (1. - t), step5(1. - .22 * exp(edge * 6.), g));
  if (edge < .035) return tone(own, uGain, 1. + .8 * on);
  float d = fract(r * 1.2 - flow * (2. + floor(h * 3.)) + h * 7.);
  return tone(own, 0., d > .86 ? 1. + .55 * on : d > .5 ? step5(.62 + (d - .5), g) : .62);
}
vec3 burn(vec4 own, ivec2 g, float t, float on) {
  float n = smoothstep(.18, .82, cloud(vec2(g) * .085 + own.a * 17.)), edge = n - (t * 1.24 - .12);
  if (edge < 0.) return tone(own, uGain + 18. * exp(edge * 7.) * (1. - t), step5(1. - .3 * exp(edge * 9.), g));
  if (edge < .035) return tone(own, uGain, 1. + .95 * on);
  if (edge < .08) return tone(own, uGain * .5, 1. + .45 * on);
  if (edge < .22 && hash(vec2(g) + floor((own.a + t) * 20.)) > .95) return tone(own, 0., 1. + .8 * on);
  return tone(own, 0., step5(1. - .5 * (1. - smoothstep(.08, .24, edge)), g));
}
vec3 way(vec4 own, ivec2 q, float t, float on, bool twice) {
  ivec2 g = q / max(1, uFace / 58);
  float half_ = float(uFace / max(1, uFace / 58)) * .5;
  vec2 c = vec2(g) + .5 - half_;
  vec3 seen = uLap == 1 ? layers(own, g, c, half_, t, on) : uLap == 2 ? whirl(own, g, c / half_, t, on) : uLap == 3 ? siphon(own, g, c / half_, t, on) : burn(own, g, t, on);
  return twice ? mix(seen, vec3(1.), .35) : seen;
}
`
