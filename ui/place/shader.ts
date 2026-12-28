export const WELLS = 0, LANDED = 1, SHADOW = 2, FLYING = 3

export const vertex = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec2 aSpot;
layout(location = 1) in vec4 aTime;
layout(location = 2) in vec3 aInk;
uniform vec2 uRes, uMid, uSize;
uniform float uNow, uCell, uFace, uShift;
uniform int uPass;
out vec2 vP;
flat out vec2 vHalf;
flat out vec3 vInk;
flat out vec4 vFeel;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1., mid = uMid + (aSpot + .5 - uSize * .5) * uCell, size = vec2(uCell * .5);
  float pad = 0.;
  vInk = aInk;
  float leaves = aTime.x - aTime.y;
  if (uPass == ${WELLS}) vFeel = vec4(smoothstep(leaves - .75, leaves - .1, uNow), smoothstep(leaves, aTime.x, uNow), 0., 0.);
  else {
    float u = clamp((uNow - aTime.x) / aTime.y + 1., 0., 1.), age = uNow - aTime.x, lift = sin(u * 3.14159) * .4, big = 1. + lift * .3;
    if (u <= 0. || (uPass == ${LANDED}) != (age >= 0.)) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    float up = 1.;
    if (aTime.zw == vec2(0.)) {
      up = smoothstep(0., .85, u);
      lift = age >= 0. ? 0. : .22 * smoothstep(.35, .8, u) * (1. - smoothstep(.8, 1., u));
      big = 1. - .1 * (1. - up) + lift * .3;
    }
    if (age >= 0.) big *= 1. - .08 * sin(min(1., age / .2) * 3.14159);
    mid += uShift - aTime.zw * (1. - u * u * (3. - 2. * u)) * uCell;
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
uniform int uPass;
in vec2 vP;
flat in vec2 vHalf;
flat in vec3 vInk;
flat in vec4 vFeel;
out vec4 o;
const vec3 DARK = vec3(.05, .04, .12);
float past(float v) { return clamp(v + .5, 0., 1.); }
void main() {
  if (uPass == ${WELLS}) {
    vec2 q = clamp(vP + vHalf, 0., uCell), r = uCell - q;
    float near = min(q.x, q.y), far = min(r.x, r.y), inside = past(near - uEdge) * past(far - uCell + uEdge + uFace);
    vec3 wall = near < far ? (q.y < q.x ? uInk[0] : uInk[3]) : (r.y < r.x ? uInk[2] : uInk[4]);
    if (uSeam > 0.) wall = mix(uInk[1], wall, past(min(near, far) - uSeam));
    vec3 deep = mix(vec3(.012, .014, .03), vec3(.026, .03, .058), past(near - uEdge - uCast * 2.) * (1. - vFeel.y));
    o = vec4(mix(wall, deep, inside), 1.) * (vFeel.x * vFeel.x * (3. - 2. * vFeel.x));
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
