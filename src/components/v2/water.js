/* The black water the hero bust stands in. Below the line the bust is reflected in its own dots,
   displaced by a small 2D wave simulation: a drop falls now and then, and the pointer and taps make
   ripples. Once the ripples die out the water is still and its loop sleeps until the next drop.
   env: { W, bw, PAD, cell, N, hy, x, y, val, base } (CSS pixels, canvas space; base is where the
   visible bust ends, a little above the bottom of its box). Returns the layer's top, the cut line of
   the bust, step(dt, input) → still moving?, wake() → ms to the next drop, poke(x, y) and the dots. */

export function water(env) {
  const { W, bw, PAD, cell, N, hy, x, y, val, base } = env
  const yw = base - 22
  const D = 108
  const GX = 72
  const GZ = 18
  const sx = W / GX
  const sz = D / GZ
  let a = new Float32Array(GX * GZ)
  let b = new Float32Array(GX * GZ)
  const R = []
  for (let i = 0; i < N; i++) if (hy[i] > yw - D && hy[i] < yw) R.push(i)
  const glints = Math.floor(bw * 1.3 / (cell * 1.3))
  const out = { count: 0, gx: new Float32Array(R.length + glints), gy: new Float32Array(R.length + glints), gs: new Float32Array(R.length + glints) }
  let drop = 0.6
  let lx = -1
  let ly = -1
  const hAt = (gx, gz) => a[Math.max(0, Math.min(GZ - 1, gz)) * GX + Math.max(0, Math.min(GX - 1, gx))]
  const disturb = (px, py, amp) => {
    const gx = Math.round(px / sx)
    const gz = Math.round((py - yw) / sz)
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        const X = gx + dx
        const Z = gz + dz
        if (X > 0 && X < GX - 1 && Z > 0 && Z < GZ - 1) a[Z * GX + X] -= amp * (dx || dz ? 0.5 : 1)
      }
  }
  return {
    top: yw - 4,
    cut: { y: yw, fade: 4 },
    step(dt, inp) {
      dt = Math.min(dt, 0.05)
      drop -= dt
      if (drop < 0) {
        drop = 3 + Math.random() * 3
        disturb(PAD + bw * (0.15 + Math.random() * 0.7), yw + 8 + Math.random() * 40, 2.4)
      }
      if (inp.on > 0.1 && inp.my > yw - 6) {
        if (lx > -1) {
          const sp = Math.hypot(inp.mx - lx, inp.my - ly)
          if (sp > 0.6) disturb(inp.mx, Math.max(yw + 4, inp.my), Math.min(3, sp * 0.22))
        }
        lx = inp.mx
        ly = inp.my
      } else lx = -1
      // the wave equation, 120 steps a second
      const n = Math.max(1, Math.round(dt * 120))
      let energy = 0
      for (let s = 0; s < n; s++) {
        for (let z = 1; z < GZ - 1; z++)
          for (let gx = 1; gx < GX - 1; gx++) {
            const i = z * GX + gx
            const v = ((a[i - 1] + a[i + 1] + a[i - GX] + a[i + GX]) / 2 - b[i]) * 0.976
            b[i] = v
            if (v > energy) energy = v
            else if (-v > energy) energy = -v
          }
        const t = a
        a = b
        b = t
      }
      let k = 0
      for (let r = 0; r < R.length; r++) {
        const i = R[r]
        const X = x[i]
        const Y = 2 * yw - y[i]
        const z = Y - yw
        if (z < 0) {
          out.gs[k++] = 0
          continue
        }
        const gx = Math.round(X / sx)
        const gz = Math.round(z / sz)
        const dX = (hAt(gx + 1, gz) - hAt(gx - 1, gz)) * 9
        const dY = (hAt(gx, gz + 1) - hAt(gx, gz - 1)) * 4
        out.gx[k] = X + dX
        out.gy[k] = Y + dY
        const f = Math.max(0, 1 - z / D)
        out.gs[k] = val[i] * 0.52 * f ** 1.6 + Math.min(0.2, Math.abs(dX) * 0.03) * f
        k++
      }
      // a fine line of light on the surface, brighter where it moves
      for (let g = 0; g < glints; g++) {
        const X = PAD + bw / 2 + (g - glints / 2) * cell * 1.3
        const hv = Math.abs(hAt(Math.round(X / sx), 1))
        out.gx[k] = X
        out.gy[k] = yw + 1.5
        out.gs[k] = (0.05 + Math.min(0.5, hv * 0.7)) * Math.exp(-(((g - glints / 2) / (glints * 0.36)) ** 2))
        k++
      }
      out.count = k
      return energy > 0.08 || inp.on > 0.1
    },
    wake: () => drop * 1000,
    poke(px, py) {
      disturb(px, Math.max(yw + 6, py), 5)
    },
    out,
  }
}
