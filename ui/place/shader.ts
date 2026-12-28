export const BOARD = 0, LANDED = 1, SHADOW = 2, FLYING = 3, WELLS = 4

export const vertex = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec2 aSpot;
layout(location = 1) in vec4 aTime;
layout(location = 2) in vec3 aInk;
uniform vec2 uRes, uMid, uSize;
uniform float uNow, uCell, uFace, uShift;
uniform int uPass, uGrid;
out vec2 vP;
flat out vec2 vHalf;
flat out vec3 vInk;
flat out vec4 vFeel;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1., mid = uMid, size = uSize * uCell * .5;
  float pad = 0.;
  vInk = aInk;
  vFeel = vec4(1., 0., 0., 0.);
  if (uPass == ${BOARD}) pad = uGrid == 4 ? max(6., uCell * .09) : 0.;
  else if (uPass == ${WELLS}) {
    float open = uGrid == 2 ? smoothstep(aTime.x - aTime.y - .75, aTime.x - aTime.y - .1, uNow) : 1.;
    mid += (aSpot + .5 - uSize * .5) * uCell;
    size = vec2(uCell * .5);
    vFeel = vec4(open, smoothstep(aTime.x - aTime.y, aTime.x, uNow), 0., 0.);
  } else {
    float u = clamp((uNow - aTime.x) / aTime.y + 1., 0., 1.), age = uNow - aTime.x, k = 1. - u, lift = sin(u * 3.14159) * .4, big = 1. + lift * .3;
    if (u <= 0. || (uPass == ${LANDED}) != (age >= 0.)) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    float up = 1.;
    if (aTime.zw == vec2(0.)) {
      if (uGrid == 0) big *= 1. - k * k * k;
      else {
        up = smoothstep(0., .85, u);
        lift = age >= 0. ? 0. : .22 * smoothstep(.35, .8, u) * (1. - smoothstep(.8, 1., u));
        big = 1. - .1 * (1. - up) + lift * .3;
      }
    }
    if (age >= 0.) big *= 1. - .08 * sin(min(1., age / .2) * 3.14159);
    mid += (aSpot + .5 - uSize * .5 - aTime.zw * (1. - u * u * (3. - 2. * u))) * uCell + uShift;
    size = vec2(uFace * .5 * big);
    pad = 1.;
    vFeel = vec4(up, lift, age >= 0. ? exp(-age * 8.) : 0., smoothstep(0., .1, age));
    if (uPass == ${SHADOW}) {
      mid += lift * vec2(.12, .2) * uCell;
      pad = vFeel.z = 1.5 + lift * (uCell * .12 + 4.);
      vFeel.x = .5 * (1. - .5 * lift) * min(1., lift * 8.);
    } else mid.y -= lift * (uCell * .3 + 16.);
  }
  vHalf = size;
  vP = corner * (size + pad);
  vec2 at = (mid + vP) / uRes * 2. - 1.;
  gl_Position = vec4(at.x, -at.y, 0., 1.);
}`

export const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform float uCell, uFace, uEdge, uSeam, uCast;
uniform vec3 uInk[5];
uniform int uPass, uGrid;
in vec2 vP;
flat in vec2 vHalf;
flat in vec3 vInk;
flat in vec4 vFeel;
out vec4 o;
const vec3 DARK = vec3(.05, .04, .12);
float past(float v) { return clamp(v + .5, 0., 1.); }
void main() {
  if (uPass == ${BOARD} && uGrid == 4) {
    vec2 e = abs(vP) - vHalf;
    float out_ = max(e.x, e.y), wide = max(6., uCell * .09);
    bool lit = vP.y < vP.x && vP.y < -vP.x || vP.x < vP.y && vP.x < -vP.y;
    o = vec4(uInk[4] * (out_ > wide - 2. ? 1. : lit ? 2.1 : 1.5), 1.);
    if (out_ < 0.) o = vec4(uInk[1], 1.);
    return;
  }
  if (uPass == ${BOARD} || uPass == ${WELLS}) {
    vec2 q = uPass == ${WELLS} ? clamp(vP + vHalf, 0., uCell) : mod(vP + vHalf, uCell), r = uCell - q;
    float near = min(q.x, q.y), far = min(r.x, r.y), low = uCell - uEdge - uFace, seen = 1.;
    vec3 wall = near < far ? (q.y < q.x ? uInk[0] : uInk[3]) : (r.y < r.x ? uInk[2] : uInk[4]), rim = uInk[1];
    vec3 deep = vec3(.012, .014, .03), base = vec3(.026, .03, .058);
    if (uGrid == 4) {
      wall = near < far ? (q.y < q.x ? uInk[4] * .6 : uInk[4] * .75) : (r.y < r.x ? uInk[4] * 1.8 : uInk[4] * 1.55);
      rim = uInk[4] * 1.3;
      deep = uInk[4] * .62;
      base = uInk[4] * .88;
    }
    if (uGrid == 3) {
      float grey = dot(vInk, vec3(.299, .587, .114));
      base = mix(vec3(grey), vInk, .45) * .2 + .012;
      deep = base * .6;
    }
    float inside = past(near - uEdge) * past(far - low), shade = past(near - uEdge - uCast * 2.);
    if (uGrid == 1) seen = mix(mix(.55, .3, inside * shade), 1., vFeel.y);
    if (uGrid == 2) seen = vFeel.x * vFeel.x * (3. - 2. * vFeel.x);
    vec3 c = mix(uSeam > 0. ? mix(rim, wall, past(min(near, far) - uSeam)) : wall, mix(deep, base, shade), inside);
    if (uGrid != 0) c = mix(c, mix(mix(uInk[1], near < far ? (q.y < q.x ? uInk[0] : uInk[3]) : (r.y < r.x ? uInk[2] : uInk[4]), uSeam > 0. ? past(min(near, far) - uSeam) : 1.), vec3(.012, .014, .03), inside), vFeel.y);
    o = vec4(c, 1.) * seen;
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
