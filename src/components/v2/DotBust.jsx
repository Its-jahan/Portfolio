import { useEffect, useRef } from 'react'
import bust from '../../assets/bio-bust.webp'
import { reducedMotion } from '../motion'
import { createGLDots } from './glDots'
import { GROUNDS } from './bustGrounds'

/* The hero bust, drawn in points of light: the photo is sampled on a fine hex grid and every sample
   becomes a dot, larger and brighter where the marble is lit (a halftone in the hero's dot language).
   Nothing is drawn before the stage lights up. When the falling light hits the head, the dots burst
   out of the point of impact and fly to their places, the head first. The pointer pushes dots aside and they
   spring back; a tap scatters them. Every 4 seconds one of four glitches runs: a slice shift, a colour
   split, a scatter and a scan line. A few motes drift up through the light (CSS, off the main thread).
   The canvas is only redrawn while something moves: at rest the frame loop stops entirely.
   Reduced motion: the finished portrait, still. */

const PAD = 72
const LEVELS = 12
const TAU = Math.PI * 2
const GLITCH_EVERY = 4000
const GLITCH_LEN = 980
const STEPS = 5
const FORM = 1050
const SPREAD = 640
const REPEL = 74
const K = 0.07
const DAMP = 0.8

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const easeOut = (t) => 1 - (1 - t) ** 3
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5

export default function DotBust({ lit, sectionRef, ground = 'none' }) {
  const wrapRef = useRef(null)
  const cvRef = useRef(null)
  const api = useRef(null)
  const litRef = useRef(lit)
  litRef.current = lit
  /* a ground needs room under the bust: the canvas reaches further down */
  const PB = ground !== 'none' ? 132 : PAD

  useEffect(() => {
    const el = wrapRef.current
    const cv = cvRef.current
    const sec = sectionRef?.current || el
    if (!el || !cv) return
    const still = reducedMotion()
    const make = GROUNDS[ground]

    let img = null
    let ctx, W, H, dpr, bw, bh
    let N = 0
    let hx, hy, x, y, vx, vy, val, sx, sy, dl, curl, boost, lev
    const RAD = new Float32Array(LEVELS)
    const ALPHA = new Float32Array(LEVELS)
    let rest, buf, bctx, tint, tctx, gld, cell, gnd, loose
    /* the ground has its own small layer and loop, so the bust's canvas can sleep between glitches */
    let gg = null
    let gcv = null
    let gctx = null
    let gTop = 0
    let graf = 0
    let gLast = 0
    let gWake = 0
    let gRun = false
    let mode = 'wait'
    let t0 = 0
    let formEnd = 0
    let wantForm = litRef.current
    let raf = 0
    let inView = true
    let disturbed = false
    let mx = -1e4
    let my = -1e4
    let ton = 0
    let on = 0
    let glitch = null
    let gType = 0
    let nextGlitch = 0
    let gTimer = 0
    let timer = 0
    let alive = true

    const offscreen = () => {
      const c = document.createElement('canvas')
      c.width = cv.width
      c.height = cv.height
      const k = c.getContext('2d')
      k.setTransform(dpr, 0, 0, dpr, 0, 0)
      return [c, k]
    }

    const build = () => {
      /* the first resize can come before the photo has loaded */
      if (!img?.naturalWidth || !alive) return
      bw = el.clientWidth
      bh = el.clientHeight
      if (!bw || !bh) return
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = bw + PAD * 2
      H = bh + PAD + PB
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      ctx = cv.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      /* sample the photo: contained in the box, sitting on its bottom edge */
      cell = bw >= 340 ? 3.5 : 3.2
      const rowH = cell * 0.866
      const s = Math.min(bw / img.naturalWidth, bh / img.naturalHeight)
      const iw = img.naturalWidth * s
      const ih = img.naturalHeight * s
      const ix = PAD + (bw - iw) / 2
      const iy = PAD + bh - ih
      const cols = Math.floor(iw / cell)
      const rows = Math.floor(ih / rowH)
      const mid = document.createElement('canvas')
      mid.width = cols * 4
      mid.height = rows * 4
      const mc = mid.getContext('2d')
      mc.imageSmoothingQuality = 'high'
      mc.drawImage(img, 0, 0, mid.width, mid.height)
      const sm = document.createElement('canvas')
      sm.width = cols
      sm.height = rows
      const sc = sm.getContext('2d', { willReadFrequently: true })
      sc.imageSmoothingQuality = 'high'
      sc.drawImage(mid, 0, 0, cols, rows)
      const d = sc.getImageData(0, 0, cols, rows).data

      const pts = []
      for (let r = 0; r < rows; r++) {
        const shift = r % 2 ? cell / 2 : 0
        for (let c = 0; c < cols; c++) {
          const k = (r * cols + c) * 4
          const a = d[k + 3] / 255
          if (a < 0.1) continue
          const L = (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255
          const t = clamp01((L - 0.08) / 0.8)
          const v = a * (0.07 + 0.93 * t ** 1.2)
          if (v < 0.06) continue
          pts.push(ix + (c + 0.5) * cell + shift, iy + (r + 0.5) * rowH, v)
        }
      }
      /* where the visible bust ends: the photo fades out above the bottom of its box */
      const lows = []
      for (let k = 0; k < pts.length; k += 3) if (pts[k + 2] > 0.25) lows.push(pts[k + 1])
      lows.sort((a, b) => a - b)
      const base = lows.length ? lows[Math.floor(lows.length * 0.995)] : PAD + bh
      const pre = make === GROUNDS.plinth ? make({ bw, bh, PAD, cell, base }) : null
      if (pre) for (let k = 0; k < pre.extra.xs.length; k++) pts.push(pre.extra.xs[k], pre.extra.ys[k], pre.extra.vs[k])
      N = pts.length / 3
      hx = new Float32Array(N)
      hy = new Float32Array(N)
      x = new Float32Array(N)
      y = new Float32Array(N)
      vx = new Float32Array(N)
      vy = new Float32Array(N)
      val = new Float32Array(N)
      sx = new Float32Array(N)
      sy = new Float32Array(N)
      dl = new Float32Array(N)
      curl = new Float32Array(N)
      boost = new Float32Array(N)
      lev = new Uint8Array(N)
      loose = new Float64Array(N)
      const headX = PAD + bw / 2
      const headY = PAD + bh * 0.16
      const far = Math.hypot(bw / 2, bh * 0.84)
      for (let i = 0; i < N; i++) {
        hx[i] = pts[i * 3]
        hy[i] = pts[i * 3 + 1]
        val[i] = pts[i * 3 + 2]
        /* every dot leaves from the point of impact, a little apart, the nearest first */
        const a = Math.random() * TAU
        const r = Math.random() * 16
        sx[i] = headX + Math.cos(a) * r
        sy[i] = headY + Math.sin(a) * r
        dl[i] = (Math.hypot(hx[i] - headX, hy[i] - headY) / far) * SPREAD + Math.random() * 160
        curl[i] = gauss() * 56
      }
      const settled = mode === 'live' || still
      x.set(settled ? hx : sx)
      y.set(settled ? hy : sy)
      for (let l = 0; l < LEVELS; l++) {
        const f = (l + 1) / LEVELS
        RAD[l] = cell * 0.5 * (0.26 + 0.74 * Math.sqrt(f))
        ALPHA[l] = 0.3 + 0.7 * f
      }

      /* the GPU draws the dots when it can (one call for thousands); the 2D canvas is the fallback */
      gld?.dispose()
      gld = createGLDots(cv.width, cv.height)
      ;[buf, bctx] = offscreen()
      ;[rest] = offscreen()
      rest.getContext('2d').drawImage(dots(hx, hy, 1, false), 0, 0, W, H)
      ;[tint, tctx] = offscreen()
      gnd = pre || (make ? make({ W, H, bw, bh, PAD, cell, N, hx, hy, x, y, val, base }) : null)

      groundLayer()

      if (still) {
        compose(rest, 0)
        if (gnd) {
          for (let k = 0; k < 90; k++) gnd.step(1 / 60, { mx: -1e4, my: -1e4, on: 0, live: true })
          drawGround(1)
        }
        return
      }
      if (wantForm && mode === 'wait') startForm()
      kick()
      gkick()
    }

    /* a canvas just for the ground, over the bottom of the bust's canvas: GPU points when it can */
    const groundLayer = () => {
      gg?.dispose()
      gcv?.remove()
      gg = null
      gcv = null
      gctx = null
      if (!gnd) return
      gTop = Math.max(0, Math.floor(gnd.top))
      const hh = H - gTop
      gg = createGLDots(Math.round(W * dpr), Math.round(hh * dpr))
      if (gg) gcv = gg.canvas
      else {
        gcv = document.createElement('canvas')
        gcv.width = Math.round(W * dpr)
        gcv.height = Math.round(hh * dpr)
        gctx = gcv.getContext('2d')
        gctx.setTransform(dpr, 0, 0, dpr, 0, -gTop * dpr)
      }
      gcv.setAttribute('aria-hidden', 'true')
      Object.assign(gcv.style, {
        position: 'absolute',
        left: `${-PAD}px`,
        top: `${gTop - PAD}px`,
        width: `calc(100% + ${PAD * 2}px)`,
        height: `${hh}px`,
        pointerEvents: 'none',
      })
      el.appendChild(gcv)
    }

    /* the dots at these positions, at strength val × m (+ boost), on a canvas ready to compose */
    const dots = (px, py, m, useBoost) => {
      if (gld) {
        const arr = typeof m === 'number' ? null : m
        gld.draw(N, px, py, (i) => val[i] * (arr ? arr[i] : m) + (useBoost ? boost[i] : 0), { width: W, height: H, dpr, cell })
        return gld.canvas
      }
      paint(bctx, px, py, m, useBoost)
      return buf
    }

    /* 2D fallback: every dot is drawn at one of a few sizes and strengths, one path per level */
    const paint = (c, px, py, m, useBoost) => {
      c.clearRect(0, 0, W, H)
      c.fillStyle = '#f4f4f6'
      for (let i = 0; i < N; i++) {
        const v = val[i] * (m === 1 ? 1 : m[i] ?? m) + (useBoost ? boost[i] : 0)
        lev[i] = v <= 0 ? 255 : Math.min(LEVELS - 1, (v * LEVELS) | 0)
      }
      for (let l = 0; l < LEVELS; l++) {
        const r = RAD[l]
        c.globalAlpha = ALPHA[l]
        c.beginPath()
        for (let i = 0; i < N; i++) {
          if (lev[i] !== l) continue
          c.moveTo(px[i] + r, py[i])
          c.arc(px[i], py[i], r, 0, TAU)
        }
        c.fill()
      }
      c.globalAlpha = 1
    }

    /* the ground's own dots, on its layer */
    const drawGround = (k) => {
      const o = gnd.out
      if (gg) {
        gg.draw(o.count, o.gx, o.gy, (i) => o.gs[i] * k, { width: W, height: H - gTop, dpr, cell, soft: true, oy: gTop })
        return
      }
      if (!gctx) return
      gctx.clearRect(0, gTop, W, H - gTop)
      gctx.fillStyle = '#f4f4f6'
      for (let i = 0; i < o.count; i++) {
        const v = o.gs[i] * k
        if (v <= 0.01) continue
        gctx.globalAlpha = Math.min(1, v * 1.4)
        gctx.beginPath()
        gctx.arc(o.gx[i], o.gy[i], cell * 0.5 * (0.26 + 0.74 * Math.sqrt(Math.min(1, v))), 0, TAU)
        gctx.fill()
      }
      gctx.globalAlpha = 1
    }

    /* the ground's loop: 30 frames a second is plenty for sand, water and mist; a still ground
       (the plinth's floor) is drawn once it has faded in, then the loop stops */
    const gtick = (now) => {
      graf = 0
      gRun = false
      if (!gnd || !inView || mode === 'wait') return
      const dt = gLast ? Math.min(66, now - gLast) : 16
      gLast = now
      const busy = gnd.step(dt / 1000, { mx, my, on, live: mode === 'live' })
      drawGround(mode === 'form' ? clamp01((now - t0 - 300) / 1400) : 1)
      if (!busy && mode === 'live') {
        /* still: sleep until the ground's next event (a trickle of sand, a drop of water) */
        const w = gnd.wake?.()
        if (w != null && Number.isFinite(w)) gWake = setTimeout(gkick, Math.max(16, w))
        return
      }
      /* the next frame after a timer, not on every display frame */
      gRun = true
      gWake = setTimeout(() => {
        graf = requestAnimationFrame(gtick)
      }, 1000 / (gnd.fps || 30) - 6)
    }
    const gkick = () => {
      if (gRun || !gnd || !inView || still || mode === 'wait') return
      clearTimeout(gWake)
      gRun = true
      gLast = 0
      graf = requestAnimationFrame(gtick)
    }

    const startForm = () => {
      mode = 'form'
      t0 = performance.now()
      formEnd = t0 + SPREAD + 220 + FORM
      kick()
      gkick()
    }

    let formMul = new Float32Array(0)

    /* one step of the particles: dust drifting, the bust forming, or springs pulling dots home */
    const step = (now) => {
      if (mode === 'wait') return 0
      if (mode === 'form') {
        if (formMul.length !== N) formMul = new Float32Array(N)
        for (let i = 0; i < N; i++) {
          const k = clamp01((now - t0 - dl[i]) / FORM)
          const e = easeOut(k)
          const bend = Math.sin(e * Math.PI) * curl[i]
          const dx = hx[i] - sx[i]
          const dy = hy[i] - sy[i]
          const dlen = Math.hypot(dx, dy) || 1
          x[i] = sx[i] + dx * e - (dy / dlen) * bend
          y[i] = sy[i] + dy * e + (dx / dlen) * bend
          formMul[i] = k > 0 ? 0.25 + 0.75 * e : 0
          boost[i] = k > 0 ? Math.sin(k * Math.PI) * 0.12 : 0
        }
        if (now >= formEnd) {
          mode = 'live'
          x.set(hx)
          y.set(hy)
          vx.fill(0)
          vy.fill(0)
          boost.fill(0)
          nextGlitch = now + 1600
        }
        return formMul
      }
      /* live: springs, the pointer's push, and the glitch that moves dots */
      let moved = 0
      const scan = glitch && glitch.type === 3 ? PAD + bh * ((now - glitch.t0) / GLITCH_LEN) * 1.04 : -1e4
      const r2 = REPEL * REPEL
      const grav = gnd?.gravity
      for (let i = 0; i < N; i++) {
        const fall = grav && loose[i] > now
        let fx = fall ? 0 : (hx[i] - x[i]) * K
        let fy = fall ? 0.6 : (hy[i] - y[i]) * K
        let b = 0
        if (on > 0.01) {
          const dx = x[i] - mx
          const dy = y[i] - my
          const d2 = dx * dx + dy * dy
          if (d2 < r2) {
            const d = Math.sqrt(d2) || 1
            const f = (1 - d / REPEL) ** 2 * 2.4 * on
            fx += (dx / d) * f
            fy += (dy / d) * f
            b = (1 - d / REPEL) * 0.32 * on
            if (grav && f > 1.2 && !fall) loose[i] = now + 1200 + Math.random() * 700
          }
        }
        const sd = Math.abs(hy[i] - scan)
        if (sd < 12) {
          b = Math.max(b, (1 - sd / 12) * 0.7)
          if (sd < 3) fx += (Math.random() - 0.5) * 1.6
        }
        boost[i] = b
        const damp = fall ? 0.985 : DAMP
        vx[i] = (vx[i] + fx) * damp
        vy[i] = (vy[i] + fy) * damp
        x[i] += vx[i]
        y[i] += vy[i]
        if (fall && y[i] > grav.floorY) {
          y[i] = grav.floorY
          vy[i] *= -0.32
          vx[i] *= 0.72
        }
        moved = Math.max(moved, Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]) + Math.abs(vx[i]) + Math.abs(vy[i]))
      }
      disturbed = moved > 0.3
      if (!disturbed) {
        x.set(hx)
        y.set(hy)
      }
      return 1
    }

    const burst = (px, py, radius, power) => {
      for (let i = 0; i < N; i++) {
        const dx = x[i] - px
        const dy = y[i] - py
        const d = Math.hypot(dx, dy)
        if (d > radius) continue
        const f = (1 - d / radius) * power
        vx[i] += (dx / (d || 1)) * f
        vy[i] += (dy / (d || 1)) * f
        if (gnd?.gravity) loose[i] = performance.now() + 1400 + Math.random() * 800
      }
      disturbed = true
    }

    const startGlitch = (now) => {
      glitch = { type: gType, t0: now, step: -1, bands: [], off: 0 }
      gType = (gType + 1) % 4
      if (gnd?.glitch) {
        gnd.glitch()
        gkick()
      }
      if (glitch.type === 2) {
        /* scatter: two bands of the bust kick sideways and spring back */
        for (let b = 0; b < 2; b++) {
          const by = PAD + bh * (0.15 + Math.random() * 0.6)
          const h = 16 + Math.random() * 26
          const dir = b ? -1 : 1
          for (let i = 0; i < N; i++) {
            if (hy[i] < by || hy[i] > by + h) continue
            vx[i] += dir * (5 + Math.random() * 7)
            vy[i] += (Math.random() - 0.5) * 2
            if (gnd?.gravity) loose[i] = now + 900 + Math.random() * 600
          }
        }
        disturbed = true
      }
    }

    /* the frame: the bust, then where it meets the ground it fades out (sand, mist) or is cut (water) */
    const compose = (layer, now) => {
      composeBust(layer, now)
      const c = gnd?.cut
      if (!c) return
      ctx.globalCompositeOperation = 'destination-out'
      const g = ctx.createLinearGradient(0, c.y - c.fade, 0, c.y)
      g.addColorStop(0, 'rgba(0,0,0,0)')
      g.addColorStop(1, 'rgba(0,0,0,1)')
      ctx.fillStyle = g
      ctx.fillRect(0, c.y - c.fade, W, c.fade)
      ctx.fillStyle = '#000'
      ctx.fillRect(0, c.y, W, H - c.y)
      ctx.globalCompositeOperation = 'source-over'
    }

    /* the dot layer, with the glitch of the moment laid over it */
    const composeBust = (layer, now) => {
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.clearRect(0, 0, W, H)
      if (!glitch) {
        ctx.drawImage(layer, 0, 0, W, H)
        return
      }
      const t = (now - glitch.t0) / GLITCH_LEN
      if (t >= 1) {
        glitch = null
        ctx.drawImage(layer, 0, 0, W, H)
        return
      }
      const st = Math.floor(t * STEPS)
      if (st !== glitch.step) {
        glitch.step = st
        glitch.off = (st % 2 ? -1 : 1) * (2 + Math.random() * 5)
        glitch.bands = Array.from({ length: 2 + ((Math.random() * 3) | 0) }, () => ({
          y: PAD + bh * (0.08 + Math.random() * 0.8),
          h: 4 + Math.random() * 24,
          dx: (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 20),
        }))
      }
      /* colour split: a cyan and a magenta copy, offset either way, behind the white dots, so only
         the edges fringe */
      const split = glitch.type === 1 || glitch.type === 2 ? glitch.off : 0
      if (split) {
        for (const [col, dx] of [
          ['#3ee6ff', -split],
          ['#ff3ea5', split],
        ]) {
          tctx.globalCompositeOperation = 'copy'
          tctx.drawImage(layer, 0, 0, W, H)
          tctx.globalCompositeOperation = 'source-in'
          tctx.fillStyle = col
          tctx.fillRect(0, 0, W, H)
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = 0.6
          ctx.drawImage(tint, dx, 0, W, H)
        }
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'destination-out'
        ctx.drawImage(layer, 0, 0, W, H)
        ctx.globalCompositeOperation = 'source-over'
      }
      ctx.drawImage(layer, 0, 0, W, H)
      if (glitch.type === 0 && st % 2 === 0) {
        for (const b of glitch.bands) {
          ctx.clearRect(0, b.y, W, b.h)
          ctx.drawImage(layer, 0, b.y * dpr, layer.width, b.h * dpr, b.dx, b.y, W, b.h)
        }
      }
    }

    /* between glitches nothing moves, so the loop sleeps until the next one is due */
    const schedule = () => {
      clearTimeout(gTimer)
      if (mode !== 'live' || !inView) return
      gTimer = setTimeout(kick, Math.max(0, nextGlitch - performance.now()))
    }

    const tick = (now) => {
      raf = 0
      if (!ctx || !inView) return
      if (mode === 'wait') {
        ctx.clearRect(0, 0, W, H)
        return
      }
      on += (ton - on) * 0.12
      if (mode === 'live' && now >= nextGlitch && !glitch) {
        startGlitch(now)
        nextGlitch = now + GLITCH_EVERY
      }
      const moving = mode === 'form' || disturbed || on > 0.01 || ton > 0 || (glitch && glitch.type >= 2)
      let layer = rest
      if (moving) {
        const m = step(now)
        layer = dots(x, y, m, mode !== 'wait')
      }
      compose(layer, now)
      if (moving || glitch) raf = requestAnimationFrame(tick)
      else schedule()
    }
    const kick = () => {
      if (!raf && ctx && inView && !still) raf = requestAnimationFrame(tick)
    }

    const local = (e) => {
      const r = cv.getBoundingClientRect()
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]
    }
    const onMove = (e) => {
      if (mode !== 'live' || e.pointerType === 'touch') return
      const [px, py] = local(e)
      const inside = px > PAD * 0.4 && px < W - PAD * 0.4 && py > PAD * 0.4 && py < H
      if (inside && on < 0.02) {
        mx = px
        my = py
      }
      mx += (px - mx) * 0.6
      my += (py - my) * 0.6
      ton = inside ? 1 : 0
      kick()
      gkick()
    }
    const onLeave = () => {
      ton = 0
    }
    const onDown = (e) => {
      if (mode !== 'live') return
      const [px, py] = local(e)
      if (px < PAD || px > W - PAD || py < PAD || py > H) return
      burst(px, py, 96, 9)
      gnd?.poke?.(px, py)
      kick()
      gkick()
    }

    api.current = {
      form() {
        if (still) return
        wantForm = true
        if (N && mode === 'wait') startForm()
      },
    }

    img = new Image()
    img.decoding = 'async'
    img.src = bust
    img
      .decode()
      .then(build)
      .catch(() => {})

    const ro = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(build, 150)
    })
    ro.observe(el)
    const io = new IntersectionObserver(([en]) => {
      inView = en.isIntersecting
      if (inView) {
        kick()
        gkick()
      } else {
        clearTimeout(gTimer)
        clearTimeout(gWake)
        cancelAnimationFrame(graf)
        graf = 0
        gRun = false
      }
    })
    io.observe(el)
    sec.addEventListener('pointermove', onMove)
    sec.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointerdown', onDown)
    return () => {
      alive = false
      gld?.dispose()
      gg?.dispose()
      gcv?.remove()
      cancelAnimationFrame(graf)
      clearTimeout(gWake)
      ro.disconnect()
      io.disconnect()
      clearTimeout(timer)
      clearTimeout(gTimer)
      cancelAnimationFrame(raf)
      sec.removeEventListener('pointermove', onMove)
      sec.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerdown', onDown)
      api.current = null
    }
  }, [sectionRef, ground, PB])

  useEffect(() => {
    if (lit) api.current?.form()
  }, [lit])

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="A marble bust of Amirhossein Jahangir, drawn in points of light"
      className="relative size-full"
    >
      <canvas
        ref={cvRef}
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{ left: -PAD, top: -PAD, width: `calc(100% + ${PAD * 2}px)`, height: `calc(100% + ${PAD + PB}px)` }}
      />
      <span aria-hidden="true" className="v-dotbust__motes">
        {Array.from({ length: 12 }, (_, i) => (
          <i
            key={i}
            style={{
              '--x': `${(i * 37) % 100}%`,
              '--s': `${1 + ((i * 7) % 3) * 0.5}px`,
              '--t': `${7 + ((i * 5) % 6)}s`,
              '--d': `${-((i * 13) % 11)}s`,
              '--sway': `${((i * 11) % 5) * 4 - 8}px`,
            }}
          />
        ))}
      </span>
    </div>
  )
}
