/* Thousands of round dots in one draw call. The dots are WebGL points: the page sends each dot's
   position and strength, the GPU sizes and shades them, with a soft anti-aliased edge. Strength 0
   hides a dot; strength 1 is the largest, brightest dot. Returns null where WebGL is not available,
   and the caller falls back to the 2D canvas. */

const VERT = `
attribute vec3 a;
uniform vec2 res;
uniform float dpr;
uniform float cell;
uniform float soft;
uniform float oy;
varying float vr;
varying float va;
void main() {
  if (a.z <= 0.004) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }
  float v = clamp(a.z, 0.0, 1.0);
  float r = cell * 0.5 * (0.26 + 0.74 * sqrt(v)) * dpr;
  vr = r;
  va = soft > 0.5 ? min(1.0, v * 1.4) : 0.3 + 0.7 * v;
  gl_PointSize = 2.0 * r + 2.0;
  vec2 c = (a.xy - vec2(0.0, oy)) / res * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`

const FRAG = `
precision mediump float;
uniform vec3 col;
varying float vr;
varying float va;
void main() {
  float d = length(gl_PointCoord - 0.5) * (2.0 * vr + 2.0);
  float k = clamp(vr + 0.5 - d, 0.0, 1.0) * va;
  gl_FragColor = vec4(col * k, k);
}`

export function createGLDots(pxWidth, pxHeight) {
  const canvas = document.createElement('canvas')
  canvas.width = pxWidth
  canvas.height = pxHeight
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, alpha: true })
  if (!gl) return null
  const sh = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
  }
  const vs = sh(gl.VERTEX_SHADER, VERT)
  const fs = sh(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  const loc = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0)
  const u = (n) => gl.getUniformLocation(prog, n)
  const uRes = u('res')
  const uDpr = u('dpr')
  const uCell = u('cell')
  const uSoft = u('soft')
  const uOy = u('oy')
  const uCol = u('col')
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.viewport(0, 0, pxWidth, pxHeight)
  gl.clearColor(0, 0, 0, 0)
  let data = new Float32Array(0)
  let cap = 0

  return {
    canvas,
    /* xs, ys in CSS pixels; strength(i) gives each dot's strength this frame */
    draw(n, xs, ys, strength, { width, height, dpr, cell, color = [0.957, 0.957, 0.965], soft = false, oy = 0 }) {
      if (n * 3 > data.length) data = new Float32Array(n * 3)
      for (let i = 0, j = 0; i < n; i++, j += 3) {
        data[j] = xs[i]
        data[j + 1] = ys[i]
        data[j + 2] = strength(i)
      }
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (n * 3 > cap) {
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
        cap = data.length
      } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 3))
      gl.uniform2f(uRes, width, height)
      gl.uniform1f(uDpr, dpr)
      gl.uniform1f(uCell, cell)
      gl.uniform1f(uSoft, soft ? 1 : 0)
      gl.uniform1f(uOy, oy)
      gl.uniform3f(uCol, color[0], color[1], color[2])
      gl.drawArrays(gl.POINTS, 0, n)
    },
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
