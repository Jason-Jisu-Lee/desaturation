export const BOARD = 0, LANDED = 1, SHADOW = 2, FLYING = 3, DECK = 4

export const vertex = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec3 aSpot;
layout(location = 1) in vec4 aTime;
layout(location = 2) in vec3 aInk;
uniform vec2 uRes, uMid, uSize;
uniform float uNow, uCell, uFace, uShift, uFar, uDeck;
uniform vec3 uTop;
uniform int uPass, uWay;
out vec2 vP;
flat out vec2 vHalf;
flat out vec3 vInk;
flat out vec4 vFeel;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1., mid = uMid, size = uSize * uCell * .5;
  float spin = 0., pad = 0.;
  vInk = aInk;
  vFeel = vec4(1., 0., 0., 0.);
  if (uPass == ${DECK}) {
    float j = float(gl_InstanceID);
    mid += vec2(0., -j * max(2., uDeck * .035));
    size = vec2(uDeck * .5);
    pad = 1.;
    vInk = uTop * (mod(j, 2.) < 1. ? .5 : .85);
    vFeel.y = 1.;
  } else if (uPass != ${BOARD}) {
    float land = aTime.x, u = clamp((uNow - land) / aTime.y + 1., 0., 1.), age = uNow - land, seed = aSpot.z, lift = 0., big = 1., seen = 1., k = 1. - u;
    vec2 off = vec2(0.);
    if (u <= 0. || (uPass == ${LANDED}) != (age >= 0.)) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    if (uWay == 0) {
      lift = k * k;
      big = 1. + .5 * lift;
      seen = smoothstep(0., .4, u);
    } else if (uWay == 1) {
      float e = u * u * (3. - 2. * u);
      if (aTime.zw == vec2(0.)) big = 1. - k * k * k;
      off = -aTime.zw * uCell * (1. - e);
      lift = sin(u * 3.14159) * .4;
      big *= 1. + lift * .3;
    } else if (uWay == 2) {
      float e = k * k, a = seed * 6.28319 + e * 2.6;
      off = vec2(cos(a), sin(a)) * e * uFar;
      spin = e * (seed - .5) * 9.;
      lift = e;
      big = 1. + e * 1.4;
      seen = smoothstep(0., .25, u);
    } else {
      float e = 1. - k * k * k;
      off = (uSize == vec2(1.) ? vec2(0., uFar) : uMid - (uMid + (aSpot.xy + .5 - uSize * .5) * uCell)) * (1. - e);
      lift = sin(u * 3.14159) * .45;
      big = mix(uSize == vec2(1.) ? 1. : uDeck / uFace, 1., e) * (1. + lift * .4);
      spin = (1. - e) * (seed - .5) * 3.;
    }
    if (age >= 0.) big *= 1. - .08 * sin(min(1., age / .2) * 3.14159);
    mid += (aSpot.xy + .5 - uSize * .5) * uCell + uShift + off;
    size = vec2(uFace * .5 * big);
    pad = 1.;
    vFeel = vec4(seen, lift, age >= 0. ? exp(-age * 8.) : 0., smoothstep(0., .1, age));
    if (uPass == ${SHADOW}) {
      mid += lift * vec2(.12, .2) * uCell;
      vFeel.z = 1.5 + lift * (uCell * .12 + 4.);
      vFeel.x *= .5 * (1. - .5 * min(1., lift));
      pad = vFeel.z;
    } else mid.y -= lift * (uCell * .3 + (uWay == 0 ? 56. : 16.));
  }
  vHalf = size;
  vP = corner * (size + pad);
  float c = cos(spin), s = sin(spin);
  vec2 at = (mid + mat2(c, s, -s, c) * vP) / uRes * 2. - 1.;
  gl_Position = vec4(at.x, -at.y, 0., 1.);
}`

export const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform float uCell, uFace, uEdge, uSeam, uCast;
uniform vec3 uInk[5];
uniform int uPass;
in vec2 vP;
flat in vec2 vHalf;
flat in vec3 vInk;
flat in vec4 vFeel;
out vec4 o;
const vec3 DARK = vec3(.05, .04, .12);
float past(float v) { return clamp(v + .5, 0., 1.); }
void main() {
  if (uPass == ${BOARD}) {
    vec2 q = mod(vP + vHalf, uCell), r = uCell - q;
    float near = min(q.x, q.y), far = min(r.x, r.y), low = uCell - uEdge - uFace;
    vec3 wall = near < far ? (q.y < q.x ? uInk[0] : uInk[3]) : (r.y < r.x ? uInk[2] : uInk[4]);
    wall = mix(uInk[1], wall, uSeam > 0. ? past(min(near, far) - uSeam) : 1.);
    float inside = past(near - uEdge) * past(far - low), shade = past(near - uEdge - uCast * 2.);
    o = vec4(mix(wall, mix(vec3(.012, .014, .03), vec3(.026, .03, .058), shade), inside), 1.);
    return;
  }
  vec2 d = vHalf - abs(vP);
  if (uPass == ${SHADOW}) {
    vec2 k = smoothstep(-vFeel.z, vFeel.z, d);
    o = vec4(0., 0., 0., k.x * k.y * vFeel.x);
    return;
  }
  vec3 c = vInk;
  float cover = past(d.x) * past(d.y) * vFeel.x, rim = max(1., vHalf.x * .05), up = min(1., vFeel.y * 3.);
  vec2 in_ = vP + vHalf;
  if (min(in_.x, in_.y) < rim) c = mix(c, vec3(1.), .35 * up);
  else if (min(d.x, d.y) < rim) c *= 1. - .35 * up;
  if (uPass == ${LANDED} && min(in_.x, in_.y) < uCast) c = mix(c, DARK, vFeel.w * .38 * (1.25 - .75 * dot(c, vec3(.299, .587, .114))));
  c = mix(c, vec3(1.), .6 * vFeel.z);
  o = vec4(c, 1.) * cover;
}`
