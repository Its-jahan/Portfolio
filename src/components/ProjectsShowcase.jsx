import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import mockupScreen from '../assets/mockup-screen.jpg'
import myLogo from '../assets/jakub-logo.svg'
import shotOpo from '../assets/works-opo.webp'
import shotInddex from '../assets/works-inddex.webp'
import shotHibuy from '../assets/works-hibuy.webp'
import { subscribeScroll, useAnimatedTrigger, reducedMotion, seg, easeOut, easeInOut, clamp01 } from './motion'

/* My three most-loved works, on a Mac that behaves like the real thing:
   1. the device rises in, zoomed/cropped for an immersive feel, with a
      menu bar, a Dock and the work open in a window;
   2. one scroll and the window genies up into the TrueDepth camera while
      the next work's Dock icon bounces and its window genies out of it;
   3. the third work opens the same way and stays on the desktop;
   4. the cropped device springs out to reveal the full mockup, framed with
      a 40px margin.
   The camera housing shows which work is on screen: 1/3, 2/3, 3/3. */

// Top crops of each project's screenshot (1600px wide at most). The full
// page shots are up to 2880×20106px, and decoding one when its window first
// shows froze the page for a third of a second mid-animation.
const WORKS = [
  { id: '01', name: 'Opo finance', initial: 'O', tile: ['#3a2c1d', '#0e0b08'], src: shotOpo },
  { id: '02', name: 'Inddex', initial: 'I', tile: ['#123a33', '#06140f'], src: shotInddex },
  { id: '03', name: 'Hi&buy', initial: 'H', tile: ['#4f6bff', '#2a2fb8'], src: shotHibuy },
]

const ASPECT = 2.169 // mockup-screen.jpg width / height

// spring-ish overshoot easing for the "alive" bounce of the reveal
const easeOutBack = (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2)
const lerp = (a, b, t) => a + (b - a) * t
const eIn2 = (t) => t * t
const eOut2 = (t) => 1 - (1 - t) * (1 - t)

/* ── timeline ──────────────────────────────────────────────────────────
   One position, `pos`, runs from 0 to 3 and drives every window and the
   counter, so they can never disagree. Each whole number is a resting
   state and each unit between them is one transition:
     0 → 1  work 1 genies into the camera, work 2 genies out of the Dock
     1 → 2  work 2 genies into the camera, work 3 genies out of the Dock
     2 → 3  the cropped device springs out to the full mockup
   Scrolling back plays the very same frames in reverse. Times below are
   ms inside a transition. */
const MIN_MS = 520 // the window pours into the camera
const OPEN_AT = 340 // the next window starts pouring out of the Dock
const OPEN_MS = 560
const BOUNCE = [70, 340] // the next app's Dock icon bounces first, like a launch
const TICK_AT = MIN_MS * 0.9 // counter ticks as the window disappears
const SEGMENT_MS = [OPEN_AT + OPEN_MS, OPEN_AT + OPEN_MS, 900]
const LAST = SEGMENT_MS.length

/* Moves `pos` toward a target at a fixed speed, one transition at a time,
   in order. A transition that has started always finishes before the
   motion can turn around, so no effect ever stops or reverses midway. */
function useTimeline() {
  const [pos, setPos] = useState(0)
  const api = useRef(null)
  if (!api.current) {
    const s = { pos: 0, target: 0, end: null, dir: 0, raf: 0, last: 0 }
    const frame = (now) => {
      let dt = Math.min(now - s.last, 50) // no leap after a hidden tab
      s.last = now
      while (dt > 0) {
        if (s.end === null) {
          if (s.pos === s.target) break
          s.dir = s.target > s.pos ? 1 : -1
          s.end = s.dir > 0 ? Math.floor(s.pos) + 1 : Math.ceil(s.pos) - 1
        }
        const k = s.dir > 0 ? s.end - 1 : s.end
        // several queued transitions (a fast touch fling) play a bit faster
        const rate = (Math.abs(s.target - s.pos) > 1 ? 1.6 : 1) / SEGMENT_MS[k]
        const need = Math.abs(s.end - s.pos) / rate
        if (dt >= need) {
          s.pos = s.end
          s.end = null
          dt -= need
        } else {
          s.pos += s.dir * rate * dt
          dt = 0
        }
      }
      setPos(s.pos)
      s.raf = s.end !== null || s.pos !== s.target ? requestAnimationFrame(frame) : 0
    }
    api.current = {
      s,
      target: () => s.target,
      busy: () => s.raf !== 0,
      go(t) {
        if (reducedMotion()) return api.current.jump(t)
        s.target = t
        if (!s.raf && (s.pos !== t || s.end !== null)) {
          s.last = performance.now()
          s.raf = requestAnimationFrame(frame)
        }
      },
      // set a state with no animation (reduced motion, or while off screen)
      jump(t) {
        cancelAnimationFrame(s.raf)
        s.raf = 0
        s.pos = s.target = t
        s.end = null
        setPos(t)
      },
    }
  }
  useEffect(() => {
    const s = api.current.s
    return () => {
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
  }, [])
  return [pos, api.current]
}

// desktop pointers step one work per scroll gesture; touch screens and
// reduced motion follow the scroll position instead
const wheelStepping = () =>
  typeof window !== 'undefined' && !reducedMotion() && !window.matchMedia('(pointer: coarse)').matches

/* ── Mac window chrome ─────────────────────────────────────────────────
   The same measurements draw the live window (DOM) and the canvas copy
   the genie pours, so the hand-off between them is invisible. */
const LIGHTS = ['#ff5f57', '#febc2e', '#28c840']
const CHROME = {
  mobile: { bar: 22, radius: 10, dot: 9, gap: 6, pad: 9, font: 11 },
  desktop: { bar: 28, radius: 12, dot: 12, gap: 8, pad: 12, font: 13 },
}

// memoised: a window only re-renders when it shows, hides or rides the entrance
const MacWindow = memo(function MacWindow({ index, c, visible, enter, imgRefs }) {
  const work = WORKS[index]
  const e = easeOut(enter)
  const style = { visibility: visible ? 'visible' : 'hidden' }
  if (enter < 1) {
    style.opacity = e
    style.transform = `translateY(${(1 - e) * 30}px) scale(${0.95 + e * 0.05})`
  }
  return (
    <div className="absolute inset-0" style={style}>
      <div
        className="flex h-full flex-col overflow-hidden bg-white shadow-[0_24px_60px_-18px_rgba(0,0,0,0.42),0_0_0_1px_rgba(0,0,0,0.06)]"
        style={{ borderRadius: c.radius }}
      >
        <div className="relative flex shrink-0 items-center border-b border-[#e4e4e7] bg-[#f4f4f5]" style={{ height: c.bar, paddingLeft: c.pad, gap: c.gap }}>
          {LIGHTS.map((color) => (
            <span key={color} className="shrink-0 rounded-full" style={{ width: c.dot, height: c.dot, background: color }} />
          ))}
          <span className="pointer-events-none absolute inset-x-0 text-center font-inter font-medium text-black/60" style={{ fontSize: c.font }}>
            {work.name}
          </span>
        </div>
        <link rel="preload" as="image" href={work.src} />
        <img
          ref={(el) => (imgRefs.current[index] = el)}
          src={work.src}
          alt={`${work.name} project preview`}
          className="block min-h-0 w-full flex-1 object-cover object-top"
          loading="eager"
          fetchPriority="high"
        />
      </div>
    </div>
  )
})

/* Decodes a screenshot into a bitmap, cropped to the top part a window can
   show and capped in size, so drawing it on every genie frame stays cheap.
   Falls back to the <img> itself. */
function prepareShot(img) {
  const nw = img.naturalWidth
  const nh = img.naturalHeight
  const sh = Math.min(nh, Math.round(nw * 1.5))
  const k = Math.min(1, 1280 / nw)
  const fallback = { src: img, nw, nh, sh: nh }
  if (!window.createImageBitmap) return Promise.resolve(fallback)
  return createImageBitmap(img, 0, 0, nw, sh, { resizeWidth: Math.round(nw * k), resizeHeight: Math.round(sh * k), resizeQuality: 'high' }).then(
    (src) => ({ src, nw, nh, sh }),
    () => fallback,
  )
}

// Draws the window into an offscreen canvas, matching MacWindow above.
function snapshotWindow(work, shot, w, h, dpr, c) {
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round(w * dpr))
  cv.height = Math.max(1, Math.round(h * dpr))
  const x = cv.getContext('2d')
  x.scale(dpr, dpr)
  x.beginPath()
  if (x.roundRect) x.roundRect(0, 0, w, h, c.radius)
  else x.rect(0, 0, w, h)
  x.clip()
  x.fillStyle = '#fff'
  x.fillRect(0, 0, w, h)
  if (shot) {
    // object-cover, anchored to the top (the source is the top `sh` rows)
    const s = Math.max(w / shot.nw, (h - c.bar) / shot.nh)
    const dw = shot.nw * s
    x.drawImage(shot.src, (w - dw) / 2, c.bar, dw, shot.sh * s)
  }
  x.fillStyle = '#f4f4f5'
  x.fillRect(0, 0, w, c.bar)
  x.fillStyle = '#e4e4e7'
  x.fillRect(0, c.bar - 1, w, 1)
  LIGHTS.forEach((color, i) => {
    x.beginPath()
    x.arc(c.pad + c.dot / 2 + i * (c.dot + c.gap), c.bar / 2, c.dot / 2, 0, Math.PI * 2)
    x.fillStyle = color
    x.fill()
  })
  x.fillStyle = 'rgba(0,0,0,0.6)'
  x.font = `500 ${c.font}px Inter, -apple-system, BlinkMacSystemFont, sans-serif`
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(work.name, w / 2, c.bar / 2 + 0.5)
  return cv
}

/* The genie, after the scanline technique of the ui-layouts Mac Genie:
   the window is cut into 1px rows; each row slides toward the target and
   narrows onto it, rows nearest the target first, so the window pours
   through a funnel. t: 0 = the window, 1 = gone into the target. `up` when
   the target (the camera) sits above the window; the Dock sits below. */
function paintGenie(ctx, snap, win, target, t, up, glowR) {
  const H = Math.max(1, Math.round(win.h))
  const sy = snap.height / H
  const lead = (y) => (up ? y / H : 1 - y / H)
  const rowY = (y) => {
    const ys = lead(y) * 0.2
    return lerp(win.y + y, target.y, eIn2(clamp01((t - ys) / (1 - ys))))
  }
  let y0 = rowY(0)
  for (let y = 0; y < H; y++) {
    const xs = lead(y) * 0.65
    const xE = easeInOut(clamp01((t - xs) / (1 - xs)))
    const left = lerp(win.x, target.x, xE)
    const width = lerp(win.x + win.w, target.x, xE) - left
    const y1 = rowY(y + 1)
    // each row covers the gap to the next one, so the funnel never stripes
    if (width >= 0.8) ctx.drawImage(snap, 0, y * sy, snap.width, sy, left, Math.min(y0, y1), width, Math.max(1, Math.abs(y1 - y0) + 0.6))
    y0 = y1
  }
  if (t > 0.75) {
    const a = eOut2((t - 0.75) / 0.25) * 0.3
    const g = ctx.createRadialGradient(target.x, target.y, 0, target.x, target.y, glowR)
    g.addColorStop(0, `rgba(255,255,255,${a})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(target.x - glowR, target.y - glowR, glowR * 2, glowR * 2)
  }
}

const MenuBar = memo(function MenuBar({ app, mobile }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 z-[21] flex h-[6.4%] max-h-[38px] min-h-[26px] items-center justify-between bg-white/30 px-3 font-inter text-black/85 backdrop-blur-md sm:px-4"
      style={{ fontSize: mobile ? 11 : 13 }}
    >
      <div className="flex items-center gap-3 sm:gap-[18px]">
        <img src={myLogo} alt="" className="size-[13px] sm:size-[15px]" />
        <span className="font-semibold">{app}</span>
        {!mobile && ['File', 'Edit', 'View', 'Window', 'Help'].map((m) => <span key={m}>{m}</span>)}
      </div>
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Wi-Fi */}
        <svg width={mobile ? 13 : 15} height={mobile ? 10 : 11} viewBox="0 0 16 12" fill="currentColor">
          <path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8 .4 10.6 10.6 0 0 0 .5 3.4l1.2 1.3A8.9 8.9 0 0 1 8 2.2Zm0 3.4c1.5 0 2.9.6 3.9 1.5l1.2-1.3A7.4 7.4 0 0 0 8 3.8a7.4 7.4 0 0 0-5.1 2l1.2 1.3c1-.9 2.4-1.5 3.9-1.5Zm0 3.4c.6 0 1.2.2 1.6.6L8 11.4 6.4 9.6c.4-.4 1-.6 1.6-.6Z" />
        </svg>
        {/* battery */}
        <svg width={mobile ? 20 : 24} height={mobile ? 10 : 11} viewBox="0 0 25 12" fill="none">
          <rect x=".5" y=".5" width="21" height="11" rx="3" stroke="currentColor" opacity=".45" />
          <rect x="2" y="2" width="15" height="8" rx="1.6" fill="currentColor" />
          <path d="M23 4v4c.8-.2 1.3-1 1.3-2S23.8 4.2 23 4Z" fill="currentColor" opacity=".45" />
        </svg>
        <span className="font-medium">{mobile ? '9:41' : 'Thu 17 Dec  9:41'}</span>
      </div>
    </div>
  )
})

const Dock = memo(function Dock({ active, hop1, hop2, size, iconRefs, dockRef }) {
  const bounce = [0, hop1, hop2]
  return (
    <div
      ref={dockRef}
      aria-hidden="true"
      className="absolute inset-x-0 bottom-[3%] z-[22] mx-auto flex w-fit items-end border border-white/40 bg-white/25 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)] backdrop-blur-xl"
      style={{ gap: size * 0.16, padding: `${size * 0.14}px ${size * 0.18}px ${size * 0.1}px`, borderRadius: size * 0.42 }}
    >
      {WORKS.map((w, i) => (
        <div key={w.id} className="flex flex-col items-center" style={{ gap: size * 0.07 }}>
          <div
            ref={(el) => (iconRefs.current[i] = el)}
            className="grid place-items-center font-display font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_6px_rgba(0,0,0,0.25)]"
            style={{
              width: size,
              height: size,
              borderRadius: size * 0.23,
              fontSize: size * 0.46,
              background: `linear-gradient(160deg, ${w.tile[0]}, ${w.tile[1]})`,
              transform: bounce[i] ? `translateY(${-bounce[i] * size * 0.3}px)` : undefined,
            }}
          >
            {w.initial}
          </div>
          <span className="rounded-full bg-black/55" style={{ width: 4, height: 4, opacity: i === active ? 1 : 0 }} />
        </div>
      ))}
      <span className="self-stretch bg-black/15" style={{ width: 1, margin: `${size * 0.08}px ${size * 0.04}px ${size * 0.18}px` }} />
      {/* folder */}
      <div className="flex flex-col items-center" style={{ gap: size * 0.07 }}>
        <svg width={size} height={size} viewBox="0 0 48 48">
          <path d="M5 13a4 4 0 0 1 4-4h10l4 4h16a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" fill="#3b9cf0" />
          <path d="M5 18a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v19a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" fill="#5db4ff" />
        </svg>
        <span style={{ width: 4, height: 4 }} />
      </div>
      {/* trash */}
      <div className="flex flex-col items-center" style={{ gap: size * 0.07 }}>
        <svg width={size} height={size} viewBox="0 0 48 48">
          <path d="M11 12h26l-2.4 28.2A3 3 0 0 1 31.6 43H16.4a3 3 0 0 1-3-2.8Z" fill="#e9ecf1" stroke="#b9c0ca" />
          <rect x="9" y="9" width="30" height="4" rx="2" fill="#cfd5dd" />
          <path d="M19 17v21M24 17v21M29 17v21" stroke="#b9c0ca" strokeWidth="1.5" />
        </svg>
        <span style={{ width: 4, height: 4 }} />
      </div>
    </div>
  )
})

export default function ProjectsShowcase() {
  const wrapRef = useRef(null)
  const screenRef = useRef(null)
  const notchRef = useRef(null)
  const holderRef = useRef(null)
  const dockRef = useRef(null)
  const iconRefs = useRef([])
  const imgRefs = useRef([])
  const canvasRef = useRef(null)
  const snaps = useRef([])
  const shots = useRef([])
  const painted = useRef(false)
  const geomRef = useRef(null)

  // the window, ready to pour: rebuilt only when its size or source changes
  const snapFor = (i) => {
    const g = geomRef.current
    const holder = holderRef.current
    if (!g || !holder) return null
    const w = holder.offsetWidth
    const h = holder.offsetHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const shot = shots.current[i] || null
    const key = `${w}x${h}@${dpr}:${shot ? 1 : 0}:${g.mobile}`
    if (!snaps.current[i] || snaps.current[i].key !== key) {
      snaps.current[i] = { key, canvas: snapshotWindow(WORKS[i], shot, w, h, dpr, g.chrome) }
    }
    return snaps.current[i].canvas
  }
  const snapForRef = useRef(snapFor)
  snapForRef.current = snapFor

  // decode each screenshot as soon as it loads, then prepare its window
  // while the browser is idle, so the first genie frame has nothing to do
  useEffect(() => {
    let dead = false
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 120))
    WORKS.forEach((_, i) => {
      const img = imgRefs.current[i]
      if (!img) return
      const prep = () => {
        if (dead || !img.naturalWidth) return
        // decode the live <img> too, so showing a hidden window later
        // doesn't stall the page on a multi-megabyte decode
        img.decode?.().catch(() => {})
        prepareShot(img).then((shot) => {
          if (dead) return
          shots.current[i] = shot
          idle(() => !dead && snapForRef.current(i))
        })
      }
      if (img.complete) prep()
      else img.addEventListener('load', prep, { once: true })
    })
    return () => {
      dead = true
    }
  }, [])
  const [vp, setVp] = useState({ w: 1280, h: 800 })

  useEffect(() => {
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const [pos, timeline] = useTimeline()
  const [inView, setInView] = useState(false)
  const [bgOff, setBgOff] = useState(0)

  useEffect(() => {
    return subscribeScroll(() => {
      const el = wrapRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      setInView(r.top < vh * 0.6)
      // luxury parallax: the wallpaper lags the page scroll a touch
      setBgOff(reducedMotion() ? 0 : Math.max(-30, Math.min(30, -r.top * 0.06)))
      if (wheelStepping()) {
        // Off screen, settle on the state a reader will meet next: the first
        // work when coming from above, the full mockup when coming back up
        // from below (also after keyboard or scrollbar jumps past it).
        if (r.bottom <= 0 && timeline.target() !== LAST) timeline.jump(LAST)
        else if (r.top >= vh && timeline.target() !== 0) timeline.jump(0)
      } else {
        // touch & reduced motion: the scroll position picks the state, and
        // the timeline still plays every transition in order to reach it
        const total = r.height - vh
        const p = total > 0 ? clamp01(-r.top / total) : 0
        timeline.go(p > 0.62 ? 3 : p > 0.36 ? 2 : p > 0.08 ? 1 : 0)
      }
    })
  }, [timeline])

  /* One scroll gesture = one work, and it fires the moment the section is
     pinned. Wheel input is captured while pinned: the first movement fires
     the next transition and the rest of that gesture (trackpad momentum
     included) is swallowed, as is any gesture that starts while a
     transition is playing. So a transition can't be skipped, doubled,
     interrupted or scrolled away from; the next gesture moves on. At either
     end a fresh gesture scrolls the page on as normal. */
  useEffect(() => {
    if (!wheelStepping()) return
    const GESTURE_GAP = 200 // ms of silence that ends a wheel gesture
    const FIRE_PX = 4 // ignore stray 1–3px dribbles
    const g = { last: 0, acc: 0, consumed: false }
    const onWheel = (e) => {
      const el = wrapRef.current
      if (!el) return
      // the event's own input time, not when it was handled: a busy frame
      // delays handling, and that delay must not read as a pause between
      // gestures (it would let the rest of one flick fire a second step)
      const now = e.timeStamp || performance.now()
      if (now - g.last > GESTURE_GAP) {
        g.acc = 0
        g.consumed = timeline.busy()
      }
      g.last = now
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const pinned = r.top <= 2 && r.bottom >= vh - 2
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * vh : e.deltaY
      if (!pinned || !dy) return
      const dir = dy > 0 ? 1 : -1
      const target = timeline.target()
      const canStep = dir > 0 ? target < LAST : target > 0
      if (!canStep && !g.consumed) return // at an end: scroll the page on
      e.preventDefault()
      if (g.consumed) return
      if (timeline.busy()) {
        g.consumed = true
        return
      }
      if (Math.sign(g.acc) !== dir) g.acc = 0
      g.acc += dy
      if (Math.abs(g.acc) >= FIRE_PX) {
        g.consumed = true
        timeline.go(target + dir)
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [timeline])

  const enter = useAnimatedTrigger(inView, 800, easeOut) // device rises + focuses on approach

  // everything below is a pure function of `pos`
  const tA = clamp01(pos) * SEGMENT_MS[0]
  const tB = clamp01(pos - 1) * SEGMENT_MS[1]
  const reveal = easeOutBack(clamp01(pos - 2), 1.4) // crop → full mockup, spring
  // genie progress of each window: into the camera (out) and from the Dock (in)
  const out1 = seg(tA, 0, MIN_MS)
  const in2 = seg(tA, OPEN_AT, SEGMENT_MS[0])
  const out2 = seg(tB, 0, MIN_MS)
  const in3 = seg(tB, OPEN_AT, SEGMENT_MS[1])
  // the work on screen; it ticks over as a window disappears into the camera
  const count = 1 + (tA >= TICK_AT ? 1 : 0) + (tB >= TICK_AT ? 1 : 0)
  // the next app's Dock icon bounces once while the previous window leaves
  const hop = (t) => Math.sin(Math.PI * seg(t, BOUNCE[0], BOUNCE[1]))
  const bounce = [0, tA < OPEN_AT ? hop(tA) : 0, tB < OPEN_AT ? hop(tB) : 0]

  // The device fills the width with a 40px side margin. At that width it's
  // taller than the space under the heading, so its bottom crops past the
  // fold (immersive, like the reference). The reveal shrinks it just enough
  // to bring the whole mockup into view, springing as it settles.
  const mobile = vp.w < 640
  const chrome = mobile ? CHROME.mobile : CHROME.desktop
  geomRef.current = { mobile, chrome }
  const DEVICE_TOP = mobile ? 276 : 248 // px from the viewport top (below the heading)
  const deviceW = Math.min(vp.w - (mobile ? 24 : 80), 1760)
  // on mobile the wallpaper crops to a tall, immersive panel (bridge-style);
  // on desktop the frame keeps the wallpaper's own aspect ratio
  const naturalH = mobile ? Math.min(vp.h * 0.6, 620) : deviceW / ASPECT
  const availH = vp.h - DEVICE_TOP - (mobile ? 20 : 40)
  const fitScale = clamp01(availH / naturalH) || 1
  const scale = 1 - (1 - fitScale) * reveal
  const dockIcon = mobile ? 30 : deviceW > 1200 ? 44 : 38
  const deviceStyle = {
    // stays fully opaque so the mockup is on screen the instant the section
    // scrolls in — the entrance reads through the slide-up + focus, no blank
    transform: `translateX(-50%) translateY(${(1 - enter) * 90}px) scale(${scale})`,
    opacity: 1,
    filter: enter < 1 ? `blur(${(1 - enter) * 8}px)` : undefined,
    transformOrigin: 'center top',
    width: `${deviceW}px`,
    willChange: 'transform, opacity, filter',
  }

  // live windows show only at rest; mid-genie the canvas draws them
  const show = [tA === 0, in2 === 1 && tB === 0, in3 === 1]

  // paint the genie frame for this position, before the browser paints
  useLayoutEffect(() => {
    const cv = canvasRef.current
    const screen = screenRef.current
    const holder = holderRef.current
    if (!cv || !screen || !holder) return
    const tasks = []
    // [work, progress, into the camera?] — progress 0 = window, 1 = gone
    if (out1 > 0 && out1 < 1) tasks.push([0, out1, true])
    if (in2 > 0 && in2 < 1) tasks.push([1, 1 - in2, false])
    if (out2 > 0 && out2 < 1) tasks.push([1, out2, true])
    if (in3 > 0 && in3 < 1) tasks.push([2, 1 - in3, false])
    const ctx = cv.getContext('2d')
    if (!tasks.length) {
      if (painted.current) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, cv.width, cv.height)
        painted.current = false
      }
      return
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = screen.clientWidth
    const H = screen.clientHeight
    const win = { x: holder.offsetLeft, y: holder.offsetTop, w: holder.offsetWidth, h: holder.offsetHeight }
    const notch = notchRef.current
    const camera = { x: W / 2, y: notch ? notch.offsetTop + notch.offsetHeight / 2 : 0 }
    const dock = dockRef.current
    const targetOf = (i, up) => {
      const icon = iconRefs.current[i]
      if (up || !icon || !dock) return camera
      return { x: dock.offsetLeft + icon.offsetLeft + icon.offsetWidth / 2, y: dock.offsetTop + icon.offsetTop + icon.offsetHeight / 2 }
    }
    const glowR = mobile ? 34 : 55
    const jobs = tasks.map(([i, t, up]) => [i, t, up, targetOf(i, up)])
    // the canvas only spans the strip the genie moves through: the window's
    // column plus its targets and their glow, full height
    const xs = jobs.map((j) => j[3].x)
    const left = Math.max(0, Math.floor(Math.min(win.x, ...xs) - glowR))
    const right = Math.min(W, Math.ceil(Math.max(win.x + win.w, ...xs) + glowR))
    const cw = Math.max(1, right - left)
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(cw * dpr)
      cv.height = Math.round(H * dpr)
    }
    if (cv.style.left !== `${left}px`) cv.style.left = `${left}px`
    if (cv.style.width !== `${cw}px`) cv.style.width = `${cw}px`
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, cv.width, cv.height)
    ctx.setTransform(dpr, 0, 0, dpr, -left * dpr, 0)
    for (const [i, t, up, target] of jobs) {
      const snap = snapFor(i)
      if (snap) paintGenie(ctx, snap, win, target, t, up, glowR)
    }
    painted.current = true
  })

  return (
    <section ref={wrapRef} className="relative w-full" style={{ height: '175vh' }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* heading pinned above the device */}
        <div className="absolute left-1/2 top-[88px] z-10 flex w-full max-w-[445px] -translate-x-1/2 flex-col items-center px-6 text-center sm:px-5">
          <h2 className="font-display text-[27px] font-medium leading-[34px] tracking-[-0.2297px] text-[#202020] sm:text-[32px] sm:leading-[40px] md:whitespace-nowrap">
            Some of my most recent projects
          </h2>
          <p className="mt-4 max-w-[365px] text-[15px] font-normal leading-[18px] text-[#404040]">
            Across phones, desktops, browsers, clouds, and every surface where work actually happens.
          </p>
          <a
            href="/works"
            className="mt-4 inline-flex h-[38px] items-center justify-center rounded-full bg-black px-4 font-inter text-[14px] font-medium leading-[15.68px] tracking-[-0.14px] text-white shadow-[inset_0_2px_4px_rgba(255,255,255,0.4),0_25px_25px_-3.75px_rgba(0,0,0,0.11)]"
          >
            View all my works
          </a>
        </div>

        <div className="absolute left-1/2" style={{ top: `${DEVICE_TOP}px`, ...deviceStyle }}>
          <div ref={screenRef} className="relative overflow-hidden rounded-[24px] border-[5px] border-black" style={{ height: naturalH }}>
            <img
              src={mockupScreen}
              alt=""
              className="absolute inset-0 block h-full w-full select-none object-cover"
              draggable="false"
              style={{ transform: `translateY(${-bgOff}px) scale(1.09)`, willChange: 'transform' }}
            />

            <MenuBar app={WORKS[count - 1].name} mobile={mobile} />

            {/* TrueDepth camera housing — count on the right, lens centered */}
            <div
              ref={notchRef}
              className="absolute left-1/2 top-0 z-30 flex h-[6.4%] max-h-[38px] min-h-[26px] w-[34%] min-w-[112px] -translate-x-1/2 items-center rounded-b-[16px] bg-black pl-3 pr-2.5 shadow-[0_3px_14px_rgba(0,0,0,0.5)] sm:w-[15%] sm:min-w-[150px] sm:pl-4 sm:pr-3"
            >
              {/* camera lens (centered) */}
              <span className="absolute left-1/2 top-1/2 grid size-[13px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#0b0b12] ring-1 ring-white/10">
                <span className="size-[5px] rounded-full bg-[#16224a]" />
                <span className="absolute right-[3px] top-[2.5px] size-[2px] rounded-full bg-[#5f83e6]" />
              </span>
              {/* which work is on screen, pushed to the right */}
              <span
                key={count}
                className="island-pop ml-auto flex items-baseline gap-[3px]"
                aria-live="polite"
                aria-label={`${count} of ${WORKS.length} works`}
              >
                <span className="font-satoshi text-[16px] font-bold leading-none text-white">{count}</span>
                <span className="font-satoshi text-[11px] font-bold leading-none text-white/50">/{WORKS.length}</span>
              </span>
            </div>

            {/* work windows over the desktop */}
            <div ref={holderRef} className="absolute inset-x-0 top-[13%] z-20 mx-auto h-[58%] w-[74%] sm:w-[52%] xl:w-[38%]">
              {WORKS.map((w, i) => (
                // the first window also rides the section's entrance
                <MacWindow key={w.id} index={i} c={chrome} visible={show[i]} enter={i === 0 ? enter : 1} imgRefs={imgRefs} />
              ))}
            </div>

            <Dock active={count - 1} hop1={bounce[1]} hop2={bounce[2]} size={dockIcon} iconRefs={iconRefs} dockRef={dockRef} />

            {/* the genie draws here: over the windows, menu bar and Dock, under the camera */}
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[25] h-full w-0" />
          </div>
        </div>
      </div>
    </section>
  )
}
