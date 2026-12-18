import { useEffect, useRef } from 'react'
import { reducedMotion } from '../motion'

/* «Dots + hover»: the hero backdrop is a field of fine round dots. At rest it is barely there, a soft
   cloudy texture that is a little brighter under the spotlight. Dots near the pointer brighten and
   grow, so the texture reads where you hover. When the stage lights up, a ring of light runs out
   through the dots from the bust. Dots stay calm behind small text (anything marked data-quiet). */

const CELL = 4.8
const R = 1.7
const REST = 0.16
const LIT = 1
const RAD = 260
const EDGE = 56
const PADQ = 22

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const ease = (v) => {
  v = clamp01(v)
  return v * v * (3 - 2 * v)
}

function hash(x, y) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
function noise(x, y) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = ease(x - xi)
  const v = ease(y - yi)
  const a = hash(xi, yi)
  const b = hash(xi + 1, yi)
  const c = hash(xi, yi + 1)
  const d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
const fbm = (x, y) => 0.6 * noise(x / 230, y / 230) + 0.3 * noise(x / 90 + 17, y / 90 + 5) + 0.1 * noise(x / 36 + 3, y / 36 + 9)

export function useDotField(sectionRef, canvasRef, targetRef, lit) {
  const api = useRef(null)

  useEffect(() => {
    const sec = sectionRef.current
    const cv = canvasRef.current
    if (!sec || !cv) return

    let ctx, rest, W, H, cols, rows, base
    let mx = -9999
    let my = -9999
    let tx = -9999
    let ty = -9999
    let on = 0
    let ton = 0
    let raf = 0
    let wave = null
    let quiet = []
    let timer = 0

    const measureQuiet = () => {
      const c = cv.getBoundingClientRect()
      quiet = [...sec.querySelectorAll('[data-quiet]')].map((e) => {
        const r = e.getBoundingClientRect()
        return [r.left - c.left, r.top - c.top, r.right - c.left, r.bottom - c.top]
      })
    }
    const calm = (x, y) => {
      let m = 1
      for (const q of quiet) {
        const d = Math.hypot(Math.max(q[0] - x, 0, x - q[2]), Math.max(q[1] - y, 0, y - q[3]))
        if (d < PADQ) m = Math.min(m, 0.12 + 0.88 * (d / PADQ))
      }
      return m
    }

    const dot = (c, x, y, r, a) => {
      c.globalAlpha = a
      c.beginPath()
      c.arc(x, y, r, 0, 6.2832)
      c.fill()
    }

    const build = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      W = cv.clientWidth
      H = cv.clientHeight
      if (!W || !H) return
      cv.width = W * dpr
      cv.height = H * dpr
      ctx = cv.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#f4f4f6'
      cols = Math.ceil(W / CELL)
      rows = Math.ceil(H / CELL)
      base = new Float32Array(cols * rows)
      /* the picture: a cloudy texture, brighter inside the spotlight cone, faded at every edge */
      for (let y = 0; y < rows; y++) {
        const cy = y * CELL + CELL / 2
        const fy = ease(cy / EDGE) * ease((H - cy) / (EDGE * 1.6))
        const half = 140 + (cy / H) * 0.36 * W
        for (let x = 0; x < cols; x++) {
          const cx = x * CELL + CELL / 2
          const fade = fy * ease(cx / EDGE) * ease((W - cx) / EDGE)
          if (fade <= 0) continue
          const cone = clamp01(1 - (Math.abs(cx - W / 2) - half) / (0.22 * W))
          const n = ease((fbm(cx, cy) - 0.28) / 0.5)
          const lum = (0.22 + 0.78 * n) * (0.4 + 0.6 * cone)
          base[y * cols + x] = (lum * 0.85 + 0.15) * fade
        }
      }
      /* the resting field, drawn once and reused under every hover frame: a tile of dots repeated over
         the canvas, then masked by the picture (one pixel per dot, scaled up without smoothing), two
         draws in place of tens of thousands */
      rest = document.createElement('canvas')
      rest.width = cv.width
      rest.height = cv.height
      const rc = rest.getContext('2d')
      const TILE = 10
      const tile = document.createElement('canvas')
      tile.width = Math.round(TILE * CELL * dpr)
      tile.height = tile.width
      const tc = tile.getContext('2d')
      tc.setTransform(tile.width / (TILE * CELL), 0, 0, tile.width / (TILE * CELL), 0, 0)
      tc.fillStyle = '#f4f4f6'
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) dot(tc, x * CELL + CELL / 2, y * CELL + CELL / 2, R * 0.75, 1)
      rc.fillStyle = rc.createPattern(tile, 'repeat')
      rc.fillRect(0, 0, rest.width, rest.height)
      const mask = document.createElement('canvas')
      mask.width = cols
      mask.height = rows
      const mc = mask.getContext('2d')
      const img = mc.createImageData(cols, rows)
      for (let i = 0; i < cols * rows; i++) {
        const a = base[i] * REST
        img.data[i * 4 + 3] = a >= 0.012 ? Math.round(a * 255) : 0
      }
      mc.putImageData(img, 0, 0)
      rc.globalCompositeOperation = 'destination-in'
      rc.imageSmoothingEnabled = false
      rc.drawImage(mask, 0, 0, cols * CELL * (rest.width / W), rows * CELL * (rest.height / H))
      rc.globalCompositeOperation = 'source-over'
      measureQuiet()
      draw()
    }

    const draw = (now) => {
      if (!ctx) return
      ctx.globalAlpha = 1
      ctx.clearRect(0, 0, W, H)
      ctx.drawImage(rest, 0, 0, W, H)
      let wr = -1
      let wk = 0
      if (wave) {
        const t = ((now || performance.now()) - wave.t0) / 1500
        if (t >= 1) wave = null
        else {
          wr = t * Math.hypot(W, H) * 0.8
          wk = 1 - t
        }
      }
      const hover = on > 0.01
      if (!hover && !wk) return
      /* only the dots the pointer or the ring touch are drawn again, brighter and a little larger */
      let x0 = 0
      let x1 = cols - 1
      let y0 = 0
      let y1 = rows - 1
      if (!wk) {
        x0 = Math.max(0, Math.floor((mx - RAD) / CELL))
        x1 = Math.min(cols - 1, Math.ceil((mx + RAD) / CELL))
        y0 = Math.max(0, Math.floor((my - RAD) / CELL))
        y1 = Math.min(rows - 1, Math.ceil((my + RAD) / CELL))
      }
      const r2 = RAD * RAD
      for (let y = y0; y <= y1; y++) {
        const cy = y * CELL + CELL / 2
        for (let x = x0; x <= x1; x++) {
          const b = base[y * cols + x]
          if (b <= 0.02) continue
          const cx = x * CELL + CELL / 2
          let k = 0
          if (hover) {
            const d2 = (cx - mx) ** 2 + (cy - my) ** 2
            if (d2 < r2) k = (1 - Math.sqrt(d2) / RAD) ** 1.6 * on
          }
          if (wk) {
            const ring = 1 - Math.abs(Math.hypot(cx - wave.x, cy - wave.y) - wr) / 80
            if (ring > 0) k = Math.max(k, ring * wk * 0.8)
          }
          if (k > 0.01) k *= calm(cx, cy)
          if (k <= 0.01) continue
          const a0 = b * REST
          const a1 = b * (REST + (LIT - REST) * k)
          dot(ctx, cx, cy, R * (0.75 + 0.35 * k), (a1 - a0) / (1 - a0))
        }
      }
    }

    const tick = (now) => {
      mx += (tx - mx) * 0.2
      my += (ty - my) * 0.2
      on += (ton - on) * 0.1
      draw(now)
      raf = wave || Math.abs(tx - mx) + Math.abs(ty - my) > 0.5 || Math.abs(ton - on) > 0.01 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      if (!raf && ctx) raf = requestAnimationFrame(tick)
    }
    const onMove = (e) => {
      const r = cv.getBoundingClientRect()
      tx = e.clientX - r.left
      ty = e.clientY - r.top
      if (on < 0.02) {
        mx = tx
        my = ty
        measureQuiet()
      }
      ton = 1
      kick()
    }
    const onLeave = () => {
      ton = 0
      kick()
    }

    api.current = {
      ripple() {
        const t = targetRef.current
        if (!ctx || !t || reducedMotion()) return
        const a = t.getBoundingClientRect()
        const r = cv.getBoundingClientRect()
        wave = { x: a.left + a.width / 2 - r.left, y: a.top + a.height * 0.12 - r.top, t0: performance.now() }
        kick()
      },
    }

    build()
    const ro = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(build, 150)
    })
    ro.observe(cv)
    sec.addEventListener('pointermove', onMove)
    sec.addEventListener('pointerleave', onLeave)
    return () => {
      ro.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      sec.removeEventListener('pointermove', onMove)
      sec.removeEventListener('pointerleave', onLeave)
      api.current = null
    }
  }, [sectionRef, canvasRef, targetRef])

  useEffect(() => {
    if (lit) api.current?.ripple()
  }, [lit])
}
