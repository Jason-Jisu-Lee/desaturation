const CORNERS = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`

export const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)

export function program(cv: HTMLCanvasElement, fragment: string, options?: WebGLContextAttributes, vertex = CORNERS) {
  const gl = cv.getContext('webgl2', { antialias: false, ...options })!, pr = gl.createProgram(), spots = new Map<string, WebGLUniformLocation | null>()
  for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
    gl.attachShader(pr, s)
  }
  gl.linkProgram(pr)
  gl.useProgram(pr)
  return {
    gl,
    at(name: string) {
      if (!spots.has(name)) spots.set(name, gl.getUniformLocation(pr, name))
      return spots.get(name)!
    },
    drop: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    draw() {
      gl.viewport(0, 0, cv.width, cv.height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
