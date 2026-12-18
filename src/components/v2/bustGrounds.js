/* What the hero bust stands on. Each ground is a small physics system in the bust's dot language,
   drawn in the same canvas as the bust:
   - sand:   grains break off the base, fall under gravity and pile into a dune (angle of repose);
             the dune slowly sinks back, so the heap keeps its size
   - water:  the bust stands in black water; below the line it is reflected in dots, displaced by a
             2D wave simulation (drops, the pointer and the glitches make the ripples)
   - plinth: a pedestal of dots; knocked dots fall, bounce and settle on the floor, then fly home
   - mist:   the base dissolves into a slow fog that drifts in a flow field, pools on the floor and
             swirls round the pointer
   env: { W, H, bw, bh, PAD, cell, N, hx, hy, x, y, val, base } (CSS pixels, canvas space; base is
   where the visible bust ends, a little above the bottom of its box). */

const TAU = Math.PI * 2
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
function noise(x, y) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = x - xi
  const v = y - yi
  const s = (a) => a * a * (3 - 2 * a)
  const h = (i, j) => hash(i * 57 + j * 131)
  const a = h(xi, yi)
  const b = h(xi + 1, yi)
  const c = h(xi, yi + 1)
  const d = h(xi + 1, yi + 1)
  return a + (b - a) * s(u) + (c - a) * s(v) + (a - b - c + d) * s(u) * s(v)
}

/* ── sand ─────────────────────────────────────────────────────────── */
function sand(env) {
  const { bw, bh, PAD, cell, N, hy, x, y, val, base } = env
  const gw = cell * 1.02
  const rh = cell * 0.8
  const floorY = base + 16
  const x0 = PAD - 30
  const C = Math.floor((bw + 60) / gw)
  const mid = C / 2
  const prof = (c) => Math.exp(-(((c - mid) / (C * 0.33)) ** 2) * 1.5)
  const MAXH = 15
  const h = new Int16Array(C)
  for (let c = 0; c < C; c++) h[c] = Math.round(MAXH * prof(c))
  const target = h.reduce((a, b) => a + b, 0)
  let total = target
  const edge = []
  for (let i = 0; i < N; i++) if (hy[i] > base - bh * 0.22 && val[i] > 0.16) edge.push(i)

  const MAXF = 240
  const fx = new Float32Array(MAXF)
  const fy = new Float32Array(MAXF)
  const fvx = new Float32Array(MAXF)
  const fvy = new Float32Array(MAXF)
  const fs = new Float32Array(MAXF)
  let nf = 0
  const HEAPMAX = C * MAXH * 2
  const out = { count: 0, gx: new Float32Array(HEAPMAX + MAXF), gy: new Float32Array(HEAPMAX + MAXF), gs: new Float32Array(HEAPMAX + MAXF) }
  let heapN = 0
  let dirty = true
  let acc = 0
  let trickle = 0
  let nextTrickle = 1.2
  let drain = 0

  const spawn = (i, kick = 0) => {
    if (nf >= MAXF || i == null) return
    fx[nf] = x[i] + (Math.random() - 0.5) * cell
    fy[nf] = y[i]
    fvx[nf] = (x[i] - (PAD + bw / 2)) * 0.12 + gauss() * (14 + kick)
    fvy[nf] = 8 + Math.random() * 22 - kick * 2
    fs[nf] = 0.35 + val[i] * 0.55
    nf++
  }
  const near = (px) => {
    let best = null
    let bd = 1e9
    for (let k = 0; k < 14; k++) {
      const i = edge[(Math.random() * edge.length) | 0]
      const d = Math.abs(x[i] - px)
      if (d < bd) {
        bd = d
        best = i
      }
    }
    return best
  }
  const settle = (c) => {
    for (let k = 0; k < 10; k++) {
      const l = c > 0 ? h[c - 1] : -1
      const r = c < C - 1 ? h[c + 1] : -1
      const lo = l < h[c] - 1 && l >= 0
      const ro = r < h[c] - 1 && r >= 0
      if (!lo && !ro) break
      c = lo && ro ? (l < r ? c - 1 : l > r ? c + 1 : Math.random() < 0.5 ? c - 1 : c + 1) : lo ? c - 1 : c + 1
    }
    if (h[c] < MAXH * 1.5) {
      h[c]++
      total++
      dirty = true
    }
  }

  return {
    top: base - bh * 0.3,
    cut: { y: floorY - MAXH * rh * 0.92, fade: 26 },
    step(dt, inp) {
      dt = Math.min(dt, 0.05)
      const hov = inp.on > 0.1 && inp.my > PAD + bh * 0.5
      if (!inp.live) acc = 0
      else {
        if (trickle > 0) trickle -= dt
        else if ((nextTrickle -= dt) <= 0) {
          trickle = 0.9 + Math.random() * 0.8
          nextTrickle = 2.6 + Math.random() * 2.6
        }
        acc += dt * ((trickle > 0 ? 26 : 0) + (hov ? 40 * inp.on : 0))
      }
      while (acc > 1 && edge.length) {
        acc -= 1
        spawn(hov && Math.random() < 0.7 ? near(inp.mx) : edge[(Math.random() * edge.length) | 0])
      }
      for (let k = 0; k < nf; k++) {
        fvy[k] += 900 * dt
        fvx[k] *= 0.996
        fx[k] += fvx[k] * dt
        fy[k] += fvy[k] * dt
        const c = Math.floor((fx[k] - x0) / gw)
        let gone = false
        if (c < 0 || c >= C) gone = fy[k] > floorY + 60
        else if (fy[k] >= floorY - h[c] * rh) {
          settle(c)
          gone = true
        }
        if (gone) {
          nf--
          fx[k] = fx[nf]
          fy[k] = fy[nf]
          fvx[k] = fvx[nf]
          fvy[k] = fvy[nf]
          fs[k] = fs[nf]
          k--
        }
      }
      // the dune sinks back at the rate it grows, from its tallest columns
      drain += dt * Math.max(0, total - target) * 3
      while (drain > 1) {
        drain -= 1
        let c = (Math.random() * C) | 0
        for (let t = 0; t < 4; t++) {
          const d = (Math.random() * C) | 0
          if (h[d] > h[c]) c = d
        }
        if (h[c] > 0) {
          h[c]--
          total--
          dirty = true
        }
      }
      if (dirty) {
        dirty = false
        heapN = 0
        for (let c = 0; c < C; c++) {
          const e = 0.45 + 0.55 * prof(c)
          for (let k = 0; k < h[c]; k++) {
            out.gx[heapN] = x0 + (c + 0.5) * gw + (k % 2 ? gw * 0.5 : 0)
            out.gy[heapN] = floorY - (k + 0.5) * rh
            out.gs[heapN] = (0.16 + 0.5 * ((k + 1) / h[c]) ** 1.4) * e * (0.85 + 0.3 * hash(c * 31 + k))
            heapN++
          }
        }
      }
      for (let k = 0; k < nf; k++) {
        out.gx[heapN + k] = fx[k]
        out.gy[heapN + k] = fy[k]
        out.gs[heapN + k] = fs[k]
      }
      out.count = heapN + nf
      return nf > 0 || trickle > 0 || hov || total - target >= 1
    },
    wake: () => nextTrickle * 1000,
    poke(px) {
      for (let k = 0; k < 46; k++) spawn(near(px), 30)
    },
    glitch() {
      for (let k = 0; k < 28; k++) spawn(edge[(Math.random() * edge.length) | 0], 20)
    },
    out,
  }
}

/* ── water ────────────────────────────────────────────────────────── */
function water(env) {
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

/* ── plinth ───────────────────────────────────────────────────────── */
function plinth(env) {
  const { bw, PAD, cell, base } = env
  const top = base - 6
  const cx = PAD + bw / 2
  const parts = [
    { w: bw * 0.64, h: 13, lo: 0.78, hi: 0.5 },
    { w: bw * 0.5, h: 58, lo: 0.52, hi: 0.26, shade: true },
    { w: bw * 0.72, h: 16, lo: 0.6, hi: 0.34 },
  ]
  const xs = []
  const ys = []
  const vs = []
  let yy = top
  const rh = cell * 0.866
  for (const p of parts) {
    const rows = Math.round(p.h / rh)
    for (let r = 0; r < rows; r++) {
      const t = r / Math.max(1, rows - 1)
      const shift = r % 2 ? cell / 2 : 0
      const n = Math.floor(p.w / cell)
      for (let c = 0; c < n; c++) {
        const X = cx - p.w / 2 + (c + 0.5) * cell + shift
        const u = c / n
        let v = p.lo + (p.hi - p.lo) * t
        v *= 0.86 + 0.28 * (1 - u) // light from the left
        if (p.shade && r < 2) v *= 0.5 // the cap's shadow on the die
        if (r === 0) v = Math.min(1, v + 0.18) // a lit top edge
        xs.push(X)
        ys.push(yy + (r + 0.5) * rh)
        vs.push(v * (0.9 + 0.2 * hash(xs.length)))
      }
    }
    yy += rows * rh
  }
  const floorY = yy + 1
  // a faint floor, fading out to the sides
  const fl = []
  const span = bw * 1.25
  const n = Math.floor(span / (cell * 1.25))
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < n; c++) {
      const u = (c - n / 2) / (n / 2)
      fl.push(cx + (c - n / 2) * cell * 1.25 + (r % 2 ? cell * 0.6 : 0), floorY + 3 + r * cell, (0.16 - r * 0.045) * Math.max(0, 1 - u * u))
    }
  const out = { count: fl.length / 3, gx: new Float32Array(fl.length / 3), gy: new Float32Array(fl.length / 3), gs: new Float32Array(fl.length / 3) }
  for (let i = 0; i < out.count; i++) {
    out.gx[i] = fl[i * 3]
    out.gy[i] = fl[i * 3 + 1]
    out.gs[i] = fl[i * 3 + 2]
  }
  return {
    top: floorY,
    extra: { xs, ys, vs },
    gravity: { floorY },
    step() {
      return false
    },
    out,
  }
}

/* ── mist ─────────────────────────────────────────────────────────── */
function mist(env) {
  const { bw, bh, PAD, N, hx, hy, base } = env
  const M = 1500
  const floorM = base + 56
  const cx = PAD + bw / 2
  const foot = []
  for (let i = 0; i < N; i++) if (hy[i] > base - bh * 0.14) foot.push(i)
  const px = new Float32Array(M)
  const py = new Float32Array(M)
  const vx = new Float32Array(M)
  const vy = new Float32Array(M)
  const life = new Float32Array(M)
  const len = new Float32Array(M)
  const str = new Float32Array(M)
  const out = { count: M, gx: px, gy: py, gs: new Float32Array(M) }
  const born = (k, fresh) => {
    const i = foot[(Math.random() * foot.length) | 0] ?? 0
    px[k] = hx[i] + gauss() * 16
    py[k] = hy[i] + gauss() * 8
    vx[k] = 0
    vy[k] = 0
    life[k] = fresh ? Math.random() : 0
    len[k] = 4 + Math.random() * 4
    str[k] = 0.18 + Math.random() * 0.3
  }
  for (let k = 0; k < M; k++) born(k, true)
  let t = 0
  let pmx = -1
  let pmy = -1
  return {
    top: base - bh * 0.22,
    fps: 20,
    cut: { y: base - 44, fade: 50 },
    step(dt, inp) {
      dt = Math.min(dt, 0.05)
      t += dt
      const ease = 1 - 0.95 ** (dt * 60)
      const pvx = pmx > -1 ? (inp.mx - pmx) / dt : 0
      const pvy = pmy > -1 ? (inp.my - pmy) / dt : 0
      if (inp.on > 0.1) {
        pmx = inp.mx
        pmy = inp.my
      } else pmx = -1
      for (let k = 0; k < M; k++) {
        life[k] += dt / len[k]
        if (life[k] >= 1) {
          born(k, false)
          continue
        }
        const ang = noise(px[k] / 70 + t * 0.12, py[k] / 70 - t * 0.08) * TAU * 1.6
        const low = py[k] > floorM - 24
        const tx = Math.cos(ang) * 14 + (px[k] - cx) * (low ? 0.5 : 0.2)
        const ty = Math.sin(ang) * 8 + (low ? 0 : 9)
        vx[k] += (tx - vx[k]) * ease
        vy[k] += (ty - vy[k]) * ease
        if (inp.on > 0.1) {
          const d = Math.hypot(px[k] - inp.mx, py[k] - inp.my)
          if (d < 90) {
            const f = (1 - d / 90) * 0.06
            vx[k] += Math.max(-900, Math.min(900, pvx)) * f
            vy[k] += Math.max(-900, Math.min(900, pvy)) * f
          }
        }
        px[k] += vx[k] * dt
        py[k] += vy[k] * dt
        if (py[k] > floorM) {
          py[k] = floorM
          vy[k] = 0
        }
        out.gs[k] = Math.sin(life[k] * Math.PI) ** 1.3 * str[k]
      }
      return true
    },
    poke(x0, y0) {
      for (let k = 0; k < M; k++) {
        const d = Math.hypot(px[k] - x0, py[k] - y0)
        if (d < 110) {
          vx[k] += ((px[k] - x0) / (d || 1)) * 140 * (1 - d / 110)
          vy[k] += ((py[k] - y0) / (d || 1)) * 80 * (1 - d / 110)
        }
      }
    },
    glitch() {
      for (let k = 0; k < M; k += 3) vx[k] += (Math.random() - 0.5) * 120
    },
    out,
  }
}

export const GROUNDS = { sand, water, plinth, mist }
export const GROUND_NAMES = ['none', 'sand', 'water', 'plinth', 'mist']
