const SPREAD = { 'One world': 700 }, TURN = 9, TURNS = 6, MOST = 32
const canvas = document.querySelector('canvas'), again = document.querySelector('.again'), names = document.querySelector('nav'), gl = canvas.getContext('webgl2', { antialias: false })
const clicks = new Float32Array(MOST * 3)
let speed = 150, count = 0, size = [1, 1], scale = 1

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`
const fragment = `#version 300 es
precision highp float;
uniform sampler2D art;
uniform vec3 clicks[${MOST}];
uniform int count;
uniform float now, scale, speed;
uniform vec2 size;
out vec4 color;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f *= f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
vec3 rgb(vec3 c) {
  vec3 k = mod(vec3(0, 8, 4) + c.x / 256. * 12., 12.);
  return c.z - c.y * min(c.z, 1. - c.z) * max(vec3(-1), min(min(k - 3., 9. - k), 1.));
}
vec3 pixel(vec2 p) {
  p = clamp(p, vec2(0), size - 1.);
  vec3 c = floor(texelFetch(art, ivec2(p), 0).xyz * 255. + .5);
  float born = 1e9, rough = .8 + .4 * noise(p / 22.) + .12 * hash(p);
  for (int i = 0; i < count; i++) born = min(born, clicks[i].z + distance(p, clicks[i].xy) * rough / speed);
  float age = max(0., now - born), left = c.x + ${TURNS * 256}. - floor(age * 256. / ${TURN}.);
  float gray = max(0., -left) / 256.;
  vec3 shown = rgb(vec3(mod(left, 256.), c.y / 100. * max(0., floor(left / 256.)) / ${TURNS}., c.z / 100. * max(0., 1. - gray)));
  return mix(shown, vec3(1), now > born ? .45 * max(0., 1. - age / .16) : 0.);
}
void main() {
  vec2 mid = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale, a = floor(mid - .4999 / scale), b = floor(mid + .4999 / scale), part = a == b ? vec2(1) : clamp((b - mid) * scale + .5, 0., 1.);
  color = vec4(a == b ? pixel(a) : mix(mix(pixel(b), pixel(vec2(a.x, b.y)), part.x), mix(pixel(vec2(b.x, a.y)), pixel(a), part.x), part.y), 1);
}`

const program = gl.createProgram()
for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, text)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program, shader)
}
gl.linkProgram(program)
gl.useProgram(program)
const at = name => gl.getUniformLocation(program, name)

function hsl(r, g, b) {
  const hi = Math.max(r, g, b) / 255, lo = Math.min(r, g, b) / 255, d = hi - lo, l = (hi + lo) / 2
  if (!d) return [0, 0, Math.round(l * 100)]
  const turn = hi * 255 === r ? (g - b) / 255 / d + 6 : hi * 255 === g ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4
  return [Math.round(turn / 6 * 256) % 256, Math.round(d / (1 - Math.abs(2 * l - 1)) * 100), Math.round(l * 100)]
}

async function load(source) {
  const image = new Image()
  image.src = source
  await image.decode()
  size = [image.width, image.height]
  const flat = new OffscreenCanvas(...size).getContext('2d')
  flat.drawImage(image, 0, 0)
  const { data } = flat.getImageData(0, 0, ...size)
  for (let i = 0; i < data.length; i += 4) data.set(hsl(data[i], data[i + 1], data[i + 2]), i)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ...size, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data.buffer))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
}

function fit() {
  const dense = devicePixelRatio, room = Math.min(innerWidth * dense / size[0], innerHeight * dense / size[1])
  scale = room < 2 ? room : Math.floor(room)
  canvas.width = Math.round(size[0] * scale)
  canvas.height = Math.round(size[1] * scale)
  canvas.style.width = canvas.width / dense + 'px'
  canvas.style.height = canvas.height / dense + 'px'
  gl.viewport(0, 0, canvas.width, canvas.height)
}

function frame() {
  gl.uniform1f(at('now'), performance.now() / 1000)
  gl.uniform1f(at('scale'), scale)
  gl.uniform1f(at('speed'), speed)
  gl.uniform2f(at('size'), ...size)
  gl.uniform1i(at('count'), count)
  gl.uniform3fv(at('clicks'), clicks)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  requestAnimationFrame(frame)
}

canvas.onpointerdown = e => {
  if (count === MOST) return
  const box = canvas.getBoundingClientRect()
  clicks.set([Math.floor((e.clientX - box.left) / box.width * size[0]), Math.floor((e.clientY - box.top) / box.height * size[1]), performance.now() / 1000], count++ * 3)
  again.style.visibility = 'visible'
}
function reset() {
  count = 0
  again.style.visibility = 'hidden'
}
again.onclick = reset

async function show(name) {
  await load(baked[name])
  speed = SPREAD[name] ?? 150
  reset()
  fit()
  for (const b of names.children) b.classList.toggle('on', b.textContent === name)
}
for (const name in baked) {
  const b = document.createElement('button')
  b.textContent = name
  b.onclick = () => show(name)
  names.append(b)
}
show(Object.keys(baked).at(-1)).then(() => {
  onresize = fit
  frame()
})
