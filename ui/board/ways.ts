export const ways = `
vec3 way(vec3 face, ivec2 q, float t, float on, bool twice) {
  int art = max(1, uFace / 58);
  ivec2 g = q / art;
  int N = uFace / art;
  float tall = float(N), x = float(g.x) + .5, y = float(g.y) + .5;
  vec3 lit = twice ? mix(face, vec3(1.), .45) : face;
  if (uLap == 1) {
    float age = fract(t - 1. + y / tall);
    if (age * tall < 2.) return mix(face, vec3(1.), on);
    float trail = max(0., 1. - age * 4.);
    return mix(lit * (1. - .4 * age), vec3(1.), .5 * trail * trail * on);
  }
  if (uLap == 2) {
    vec2 c = vec2(x, y) - tall * .5, hand = vec2(sin(t * 6.28319), -cos(t * 6.28319));
    float turn = fract(atan(c.x, -c.y) / 6.28319 + 1.);
    if (dot(c, hand) > -1. && abs(c.x * hand.y - c.y * hand.x) < 1.) return mix(face, vec3(1.), on);
    return turn < t ? lit : face * .5;
  }
  if (uLap == 3) {
    int size = max(1, uFace / 8);
    ivec2 b = min(q / size, ivec2(7)), r = q - b * size;
    float turn = floor(fract(sin(float(b.y * 8 + b.x + 1) * 12.9898) * 43758.5453) * 64.), since = t * 66. - turn;
    if (since < 0.) return lit;
    if (since < 2.) return mix(face, vec3(1.), on);
    float grey = dot(face, vec3(.299, .587, .114)) * .62;
    return vec3(grey) * (r.x < art || r.y < art ? .7 : 1.);
  }
  if (uLap == 4) {
    float down = t < .92 ? 1. - pow(1. - t / .92, 2.) : 1. - (t - .92) / .08;
    int deep = int(down * 9. + .5), l = g.x, u = g.y, r = N - 1 - g.x, d = N - 1 - g.y, m = min(min(l, r), min(u, d));
    if (m < deep) return face * (m == u ? .2 : m == l ? .3 : m == d ? .62 : .48);
    if (m == deep && deep > 0) return mix(lit, vec3(1.), (u == deep || l == deep ? .1 : .4) * on);
    return lit * (1. - .3 * down);
  }
  float full = t < .08 ? 1. - t / .08 : (t - .08) / .92;
  float rise = y - tall * (1. - full) + floor(1.6 * sin(x * .32 + t * 30.) + .5);
  if (full > .99) return lit;
  if (rise < 0.) return face * .34;
  if (rise < 1.) return mix(face, vec3(1.), .9 * on);
  if (rise < 3.) return mix(lit, vec3(1.), .35 * on);
  return lit;
}
`
