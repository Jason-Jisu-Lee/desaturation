{
  const canvas = Object.assign(document.createElement('canvas'), { className: 'bg' }), gl = canvas.getContext('webgl2', { antialias: false, alpha: false }), made = new Map()
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const head = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec4 uBoard;
uniform float uTime;
uniform vec3 uRamp[6];
uniform vec3 uAccent;
out vec4 o;
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p) {
  return noise(p) * .5 + noise(p * 2.03 + 7.) * .28 + noise(p * 4.1 + 19.) * .15 + noise(p * 8.3 + 3.) * .07;
}
float bayer(vec2 p) {
  float v = 0., k = .5;
  for (int i = 0; i < 3; i++) {
    vec2 b = mod(floor(p / exp2(float(i))), 2.);
    v += (b.x + b.y == 1. ? b.x > .5 ? .5 : .75 : b.x > .5 ? .25 : 0.) * k * 2. * .5;
    k *= .25;
  }
  return clamp(v * 1.5, 0., .98);
}
vec3 ramp(float v, vec2 p) {
  return uRamp[int(clamp(floor(v * 5. + bayer(p)), 0., 5.))];
}
`
  const tail = `
void main() {
  vec2 p = vec2(gl_FragCoord.x - .5, uRes.y - gl_FragCoord.y - .5);
  o = vec4(scene(floor(p)), 1.);
}`
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  let now, last = -1
  const build = src => {
    const pr = gl.createProgram()
    for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }'], [gl.FRAGMENT_SHADER, head + src + tail]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      gl.attachShader(pr, s)
    }
    gl.linkProgram(pr)
    return pr
  }
  DEMO.back = {
    canvas,
    use(t) {
      if (!made.has(t)) made.set(t, build(t.glsl))
      now = made.get(t)
      gl.useProgram(now)
      gl.uniform3fv(gl.getUniformLocation(now, 'uRamp'), t.ramp.flatMap(rgb))
      gl.uniform3fv(gl.getUniformLocation(now, 'uAccent'), rgb(t.accent))
      last = -1
    },
    size(w, h) {
      canvas.width = Math.ceil(w / 4)
      canvas.height = Math.ceil(h / 4)
      canvas.style.width = canvas.width * 4 + 'px'
      canvas.style.height = canvas.height * 4 + 'px'
      last = -1
    },
    draw(t) {
      const step = Math.floor((calm.matches ? 20 : t + 20) * 20)
      if (!now || step === last) return
      last = step
      const f = DEMO.frame, at = n => gl.getUniformLocation(now, n)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at('uRes'), canvas.width, canvas.height)
      gl.uniform4f(at('uBoard'), f.x / 4, f.y / 4, f.w / 4, f.h / 4)
      gl.uniform1f(at('uTime'), step / 20)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
