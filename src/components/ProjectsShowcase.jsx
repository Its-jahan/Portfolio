import { useEffect, useRef, useState } from 'react'
import mockupScreen from '../assets/mockup-screen.jpg'
import { subscribeScroll, useAnimatedTrigger, reducedMotion, seg, easeOut, easeInOut, clamp01 } from './motion'

/* My three most-loved works, shown on a device that behaves like a real
   Apple product page:
   1. the device rises in, zoomed/cropped for an immersive feel;
   2. works one & two genie-minimize up behind the TrueDepth camera, and
      the next work rises in as each one disappears;
   3. work three flies in with a spring and STAYS on the desktop;
   4. the cropped device springs out to reveal the full mockup, framed with
      a 40px margin.
   The camera housing shows which work is on screen: 1/3, 2/3, 3/3. */

const MEDIA = 'https://jahan-portfolio-nu.vercel.app'

const WORKS = [
  {
    id: '01',
    src: encodeURI(MEDIA + '/images/projects/opo/forex.png'),
    mode: 'genie',
  },
  {
    id: '02',
    src: encodeURI(MEDIA + '/images/projects/inddex/1440w light.png'),
    mode: 'genie',
  },
  {
    id: '03',
    src: encodeURI(MEDIA + '/images/projects/HIBUY/Desktop - 8.png'),
    mode: 'stay',
  },
]

const ASPECT = 2.169 // mockup-screen.jpg width / height

// spring-ish overshoot easings for the "alive" bounce
const easeOutBack = (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2)

/* ── timeline ──────────────────────────────────────────────────────────
   One position, `pos`, runs from 0 to 3 and drives every window and the
   counter, so they can never disagree. Each whole number is a resting
   state and each unit between them is one transition:
     0 → 1  work 1 genies into the camera, work 2 rises in
     1 → 2  work 2 genies into the camera, work 3 springs in and stays
     2 → 3  the cropped device springs out to the full mockup
   Scrolling back plays the very same frames in reverse, like restoring a
   window from the Dock. Times below are ms inside a transition. */
const GENIE_MS = 850 // the minimize itself
const NEXT_AT = 535 // the next work starts rising once the genie reaches the camera
const SEGMENT_MS = [NEXT_AT + 550, NEXT_AT + 650, 900]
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

/* genie silhouette: the window necks toward top-center like the macOS
   genie warp. pinch 0 = rectangle, 1 = pinched to a spout. */
function geniePolygon(pinch) {
  const N = 10
  const neck = (yf) => 50 * (1 - pinch * 0.95 * Math.pow(1 - yf, 2.2))
  const pts = []
  for (let s = 0; s <= N; s++) pts.push([50 - neck(s / N), (s / N) * 100])
  for (let s = N; s >= 0; s--) pts.push([50 + neck(s / N), (s / N) * 100])
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(', ')})`
}

function WorkCard({ work }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[18px] bg-white shadow-[0_30px_70px_-20px_rgba(0,0,0,0.4),0_0_0_1px_rgba(0,0,0,0.06)]">
      {/* Preload the image so the browser fetches it immediately */}
      <link rel="preload" as="image" href={work.src} />
      <img
        src={work.src}
        alt={`Project ${work.id}`}
        className="block h-full w-full object-cover object-top"
        loading="eager"
        fetchPriority="high"
      />
    </div>
  )
}

function GenieWindow({ work, appearT, genieT, dyLocal }) {
  const pinch = easeOut(seg(genieT, 0, 0.55))
  const rise = easeInOut(seg(genieT, 0.08, 1))
  const squashY = 1 - 0.9 * rise
  const squashX = 1 - 0.86 * rise
  const opacity = Math.min(easeOut(appearT), 1 - seg(genieT, 0.82, 1))
  if (opacity <= 0.001) return null
  const style = {
    opacity,
    clipPath: genieT > 0.001 ? geniePolygon(pinch) : undefined,
    transform:
      genieT > 0.001
        ? `translateY(${rise * dyLocal}px) scale(${squashX}, ${squashY})`
        : `translateY(${(1 - easeOut(appearT)) * 30}px) scale(${0.95 + easeOut(appearT) * 0.05})`,
    transformOrigin: 'center top',
    willChange: 'transform, opacity, clip-path',
  }
  return (
    <div className="absolute inset-0" style={style}>
      <WorkCard work={work} />
    </div>
  )
}

function StayWindow({ work, arriveT }) {
  if (arriveT <= 0.001) return null
  // flies up from below and springs into place, then stays
  const b = easeOutBack(clamp01(arriveT), 1.9)
  const ty = (1 - b) * 120
  const opacity = clamp01(arriveT * 2)
  return (
    <div
      className="absolute inset-0"
      style={{ opacity, transform: `translateY(${ty}px) scale(${0.96 + 0.04 * clamp01(arriveT * 1.4)})`, transformOrigin: 'center bottom', willChange: 'transform, opacity' }}
    >
      <WorkCard work={work} />
    </div>
  )
}

export default function ProjectsShowcase() {
  const wrapRef = useRef(null)
  const notchRef = useRef(null)
  const holderRef = useRef(null)
  const geom = useRef({ dy: -320 })
  const [vp, setVp] = useState({ w: 1280, h: 800 })

  useEffect(() => {
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    return subscribeScroll(() => {
      const n = notchRef.current
      const h = holderRef.current
      if (!n || !h) return
      // measure in the device's own (unscaled) layout space via offsets so
      // the genie target stays correct regardless of the device zoom scale
      const dy = n.offsetTop + n.offsetHeight / 2 - h.offsetTop
      if (Number.isFinite(dy)) geom.current.dy = dy
    })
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
        timeline.go(p > 0.62 ? 3 : p > 0.4 ? 2 : p > 0.16 ? 1 : 0)
      }
    })
  }, [timeline])

  /* One scroll gesture = one work. While the section is pinned, wheel
     input is captured: the first gesture fires the next transition and
     the rest of that gesture (trackpad momentum included) is swallowed, as
     is any gesture that starts while a transition is playing. So a
     transition can't be skipped, doubled, interrupted or scrolled away
     from; the next gesture moves on. At either end a fresh gesture
     scrolls the page on as normal. */
  useEffect(() => {
    if (!wheelStepping()) return
    const GESTURE_GAP = 200 // ms of silence that ends a wheel gesture
    const FIRE_PX = 4 // ignore stray 1–3px dribbles
    const g = { last: 0, acc: 0, consumed: false, landing: false }
    const onWheel = (e) => {
      const el = wrapRef.current
      if (!el) return
      const now = performance.now()
      const fresh = now - g.last > GESTURE_GAP
      g.last = now
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const pinned = r.top <= 2 && r.bottom >= vh - 2
      if (fresh) {
        g.acc = 0
        g.consumed = timeline.busy()
        // a gesture that scrolled the section into place lands on it
        // instead of also firing the first transition
        g.landing = !pinned
      }
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * vh : e.deltaY
      if (!pinned || !dy) return
      const dir = dy > 0 ? 1 : -1
      const target = timeline.target()
      const canStep = dir > 0 ? target < LAST : target > 0
      if (!canStep && !g.consumed) return // at an end: scroll the page on
      e.preventDefault()
      if (g.consumed || g.landing) return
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
  const g0 = easeInOut(seg(tA, 0, GENIE_MS))
  const a1 = easeOut(seg(tA, NEXT_AT, SEGMENT_MS[0]))
  const g1 = easeInOut(seg(tB, 0, GENIE_MS))
  const a2 = seg(tB, NEXT_AT, SEGMENT_MS[1]) // StayWindow springs itself
  const reveal = easeOutBack(clamp01(pos - 2), 1.4) // crop → full mockup, spring

  // the work on screen: it ticks over the moment a window reaches the
  // camera and the next one starts to rise (and back, in reverse)
  const count = 1 + (tA >= NEXT_AT ? 1 : 0) + (tB >= NEXT_AT ? 1 : 0)

  // The device fills the width with a 40px side margin. At that width it's
  // taller than the space under the heading, so its bottom crops past the
  // fold (immersive, like the reference). The reveal shrinks it just enough
  // to bring the whole mockup into view, springing as it settles.
  const mobile = vp.w < 640
  const DEVICE_TOP = mobile ? 276 : 248 // px from the viewport top (below the heading)
  const deviceW = Math.min(vp.w - (mobile ? 24 : 80), 1760)
  // on mobile the wallpaper crops to a tall, immersive panel (bridge-style);
  // on desktop the frame keeps the wallpaper's own aspect ratio
  const naturalH = mobile ? Math.min(vp.h * 0.6, 620) : deviceW / ASPECT
  const availH = vp.h - DEVICE_TOP - (mobile ? 20 : 40)
  const fitScale = clamp01(availH / naturalH) || 1
  const scale = 1 - (1 - fitScale) * reveal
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
          <div className="relative overflow-hidden rounded-[24px] border-[5px] border-black" style={{ height: naturalH }}>
            <img
              src={mockupScreen}
              alt=""
              className="absolute inset-0 block h-full w-full select-none object-cover"
              draggable="false"
              style={{ transform: `translateY(${-bgOff}px) scale(1.09)`, willChange: 'transform' }}
            />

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
            <div ref={holderRef} className="absolute left-1/2 top-[13%] z-20 h-[58%] w-[74%] -translate-x-1/2 sm:w-[52%] xl:w-[38%]">
              <GenieWindow work={WORKS[0]} appearT={enter} genieT={g0} dyLocal={geom.current.dy} />
              <GenieWindow work={WORKS[1]} appearT={a1} genieT={g1} dyLocal={geom.current.dy} />
              <StayWindow work={WORKS[2]} arriveT={a2} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
