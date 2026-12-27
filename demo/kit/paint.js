DEMO.painter = cv => {
  const gl = cv.getContext('webgl2', { antialias: false }), pr = gl.createProgram()
  const add = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
    gl.attachShader(pr, s)
  }
  add(gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }')
  add(gl.FRAGMENT_SHADER, DEMO.shader)
  gl.linkProgram(pr)
  gl.useProgram(pr)
  const at = name => gl.getUniformLocation(pr, name)
  const put = (i, w, h, src) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    if (src.length) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
  }
  for (const [i, name] of ['uPic', 'uState', 'uStamp'].entries()) {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    gl.uniform1i(at(name), i)
  }
  let stamp
  return {
    gl,
    inks: tint => gl.uniform3fv(at('uInk'), DEMO.inks.flatMap(hex => [1, 3, 5].map((i, k) => parseInt(hex.slice(i, i + 2), 16) / 255 * tint[k]))),
    board(picture, cells, w, h) {
      put(0, w, h, picture)
      put(1, w, h, cells)
      gl.uniform2i(at('uSize'), w, h)
    },
    draw(x, y, c, q, st, beam, time) {
      if (st !== stamp) {
        put(2, c / q * 2, c / q, (stamp = st).data)
        gl.uniform1i(at('uRing'), st.ring)
        gl.uniform1i(at('uBlock'), st.block)
        gl.uniform1i(at('uBlocks'), st.blocks)
        gl.uniform1i(at('uCap'), st.cap)
      }
      gl.viewport(0, 0, cv.width, cv.height)
      gl.uniform2i(at('uOrigin'), x, y)
      gl.uniform1i(at('uCell'), c)
      gl.uniform1i(at('uQ'), q)
      gl.uniform1i(at('uH'), cv.height)
      gl.uniform1i(at('uBeam'), beam)
      gl.uniform1f(at('uTime'), time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
