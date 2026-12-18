import { useEffect, useRef, useState } from 'react'
import waxSeal from '../assets/stamped.webp'
import bust from '../assets/bio-bust.webp'
import { reducedMotion } from './motion'
import { Arrow } from './v2/Section'
import DotBust from './v2/DotBust'
import { GROUND_NAMES } from './v2/bustGrounds'
import { useDotField } from './v2/useDotField'

const FALL = 900
const EMBERS = 10

/* Yerevan local time, ticking */
function useYerevanTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Yerevan', hour: '2-digit', minute: '2-digit' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 20000)
    return () => clearInterval(id)
  }, [])
  return t
}

/* On load a ball of light falls onto the bust's head and the stage lights up
   (the same light as the footer's wordmark). Reduced motion: lit at once. */
function useStageIgnite(sectionRef, skyRef, targetRef, setLit) {
  useEffect(() => {
    const sec = sectionRef.current
    const sky = skyRef.current
    const target = targetRef.current
    if (!sec || !sky || !target) return
    if (reducedMotion()) {
      setLit(true)
      return
    }
    const anims = []
    let hitTimer = 0
    const an = (el, k, o) => anims.push(el.animate(k, { fill: 'both', ...o }))

    const run = () => {
      const S = sec.getBoundingClientRect()
      const T = target.getBoundingClientRect()
      const hx = T.left - S.left + T.width / 2
      const hy = T.top - S.top + T.height * 0.16
      const ww = Math.min(S.width, 900)
      const top = 40
      const dy = hy - top
      const P = [
        [hx + ww * 0.42, top],
        [hx + ww * 0.22, top + dy * 0.12],
        [hx + ww * 0.02, hy - Math.max(120, dy * 0.5)],
        [hx, hy],
      ]
      const bez = (t) => {
        const u = 1 - t
        return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i])
      }
      const K = 48
      const halo = []
      const core = []
      const tail = []
      let pv = bez(0)
      for (let i = 0; i <= K; i++) {
        const t = i / K
        const m = t < 0.18 ? 0 : Math.pow((t - 0.18) / 0.82, 2.1)
        const [x, y] = bez(m)
        const v = Math.hypot(x - pv[0], y - pv[1])
        const a = Math.atan2(y - pv[1], x - pv[0])
        const f = Math.min(1, Math.max(0, (t - 0.08) / 0.62))
        const e = f * f * (3 - 2 * f)
        const tr = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
        halo.push({ offset: t, transform: `${tr} scale(${(1.5 - 1.12 * e).toFixed(3)})`, opacity: (Math.min(1, t / 0.22) * (0.2 + 0.75 * e)).toFixed(3) })
        core.push({ offset: t, transform: `${tr} scale(${(0.5 + 0.5 * e).toFixed(3)})`, opacity: (e * e).toFixed(3) })
        tail.push({ offset: t, transform: `${tr} rotate(${a.toFixed(3)}rad) scaleX(${Math.min(1, v / 14).toFixed(3)})`, opacity: (Math.max(0, (t - 0.4) / 0.6) * 0.9).toFixed(3) })
        pv = [x, y]
      }
      const q = (c) => sky.querySelector(c)
      const L = { duration: FALL, easing: 'linear' }
      an(q('.ig-halo'), [...halo.slice(0, -1), { ...halo[K], opacity: 0 }], L)
      an(q('.ig-core'), [...core.slice(0, -1), { ...core[K], opacity: 0 }], L)
      an(q('.ig-tail'), [...tail.slice(0, -1), { ...tail[K], opacity: 0 }], L)
      const at = `translate(${hx.toFixed(1)}px,${hy.toFixed(1)}px)`
      const HIT = FALL - 20
      an(q('.ig-flash'), [{ transform: `${at} scale(.12)`, opacity: 0 }, { transform: `${at} scale(.32)`, opacity: 0.95, offset: 0.12 }, { transform: `${at} scale(1.1)`, opacity: 0 }], { duration: 700, delay: HIT, easing: 'cubic-bezier(.2,.7,.3,1)' })
      an(q('.ig-pop'), [{ transform: `${at} scale(.3)`, opacity: 1 }, { transform: `${at} scale(1.2)`, opacity: 0 }], { duration: 420, delay: HIT, easing: 'ease-out', fill: 'forwards' })
      an(q('.ig-line'), [{ transform: `${at} scaleX(.05)`, opacity: 0.9 }, { transform: `${at} scaleX(.8)`, opacity: 0 }], { duration: 560, delay: HIT, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' })
      sky.querySelectorAll('.ig-em').forEach((el) => {
        const a = -Math.PI * (0.1 + 0.8 * Math.random())
        const v = 50 + 110 * Math.random()
        const X = Math.cos(a) * v * 1.3
        const Y = Math.sin(a) * v * 0.8
        const sc = 0.5 + 0.6 * Math.random()
        an(
          el,
          [
            { transform: `${at} scale(${sc})`, opacity: 1 },
            { transform: `translate(${(hx + X).toFixed(1)}px,${(hy + Y).toFixed(1)}px) scale(${sc})`, opacity: 0.8, offset: 0.5 },
            { transform: `translate(${(hx + X * 1.35).toFixed(1)}px,${(hy + Y * 0.75 + 40).toFixed(1)}px) scale(${sc * 0.5})`, opacity: 0 },
          ],
          { duration: 560 + 300 * Math.random(), delay: HIT, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' },
        )
      })
      hitTimer = setTimeout(() => setLit(true), HIT)
    }

    /* the light only falls once the fonts and the bust are ready, so everything appears complete at
       the impact; on a slow connection it falls anyway after 2.5 s */
    let started = false
    const go = () => {
      if (started) return
      started = true
      requestAnimationFrame(() => setTimeout(run, 160))
    }
    const img = new Image()
    img.src = bust
    Promise.all([document.fonts?.ready ?? Promise.resolve(), img.decode().catch(() => {})]).then(go)
    const fallback = setTimeout(go, 2500)
    return () => {
      clearTimeout(fallback)
      clearTimeout(hitTimer)
      anims.forEach((a) => a.cancel())
    }
  }, [sectionRef, skyRef, targetRef, setLit])
}

/* the floating cards drift with the pointer, nearer ones further */
function useParallax(sectionRef) {
  useEffect(() => {
    const sec = sectionRef.current
    if (!sec || reducedMotion() || !window.matchMedia('(pointer: fine)').matches) return
    const els = [...sec.querySelectorAll('[data-depth]')]
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let raf = 0
    const tick = () => {
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      els.forEach((el) => {
        const d = +el.dataset.depth
        el.style.translate = `${(x * d).toFixed(2)}px ${(y * d).toFixed(2)}px`
      })
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e) => {
      const r = sec.getBoundingClientRect()
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onLeave = () => {
      tx = 0
      ty = 0
      if (!raf) raf = requestAnimationFrame(tick)
    }
    sec.addEventListener('pointermove', onMove)
    sec.addEventListener('pointerleave', onLeave)
    return () => {
      sec.removeEventListener('pointermove', onMove)
      sec.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [sectionRef])
}

function Float({ depth, delay, lit, className = '', children }) {
  return (
    <div data-depth={depth} data-quiet className={`absolute z-[4] ${className}`}>
      <div
        className="v-panel v-light !rounded-[18px] bg-[rgba(0,0,0,0.78)] p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_24px_50px_-24px_rgba(0,0,0,0.95)] backdrop-blur-[16px]"
        style={{
          opacity: lit ? 1 : 0,
          transform: lit ? 'none' : 'translateY(18px) scale(0.96)',
          filter: lit ? 'none' : 'blur(12px)',
          transition: `opacity 900ms cubic-bezier(.16,1,.3,1) ${delay}ms, transform 1100ms cubic-bezier(.16,1,.3,1) ${delay}ms, filter 900ms cubic-bezier(.16,1,.3,1) ${delay}ms`,
        }}
      >
        {children}
      </div>
    </div>
  )
}

/* ?bust=sand|water|plinth|mist picks what the bust stands on, and shows a picker to compare them */
const readGround = () => {
  try {
    const g = new URLSearchParams(window.location.search).get('bust')
    return GROUND_NAMES.includes(g) ? g : null
  } catch {
    return null
  }
}
const GROUND_LABEL = { none: 'None', sand: 'Sand', water: 'Water', plinth: 'Plinth', mist: 'Mist' }
/* the room each ground needs under the bust's box */
const ROOM = { sand: 40, water: 64, plinth: 100, mist: 70 }

function GroundPicker({ value, onChange }) {
  return (
    <div className="v-stagewait pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 lg:bottom-6 lg:justify-end lg:px-6">
      <div
        role="radiogroup"
        aria-label="What the bust stands on"
        className="pointer-events-auto flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-black p-1 shadow-[0_10px_40px_rgba(0,0,0,0.6)]"
      >
        {GROUND_NAMES.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            onClick={() => onChange(n)}
            className={`h-9 shrink-0 rounded-full px-4 text-[13px] font-medium transition-colors ${
              value === n ? 'bg-ink text-black' : 'text-fg2 hover:bg-white/10 hover:text-ink'
            }`}
          >
            {GROUND_LABEL[n]}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Hero() {
  const sectionRef = useRef(null)
  const skyRef = useRef(null)
  const targetRef = useRef(null)
  const dotsRef = useRef(null)
  const [lit, setLit] = useState(false)
  const [picked, setPicked] = useState(readGround)
  const ground = picked || 'none'
  const grounded = ground !== 'none'
  const pick = (n) => {
    setPicked(n)
    try {
      window.history.replaceState(null, '', `?bust=${n}${window.location.hash}`)
    } catch {
      /* the picker still works without the URL */
    }
  }
  const time = useYerevanTime()
  useStageIgnite(sectionRef, skyRef, targetRef, setLit)
  // the nav and the page rails wait for the impact too
  useEffect(() => {
    if (lit) document.documentElement.dataset.stage = 'lit'
  }, [lit])
  useParallax(sectionRef)
  useDotField(sectionRef, dotsRef, targetRef, lit)

  return (
    <section ref={sectionRef} className="v-hero relative overflow-hidden" data-lit={lit ? '1' : '0'}>
      {/* backdrop: the spotlight and the dot field */}
      <div aria-hidden="true" className="v-hero__beam" />
      <canvas ref={dotsRef} aria-hidden="true" className="v-hero__dots" />

      {/* the falling light */}
      <div ref={skyRef} className="ig-s !z-[3]" aria-hidden="true">
        <b className="ig-halo" />
        <b className="ig-tail" />
        <b className="ig-core" />
        <b className="ig-flash" />
        <b className="ig-line" />
        <b className="ig-pop" />
        {Array.from({ length: EMBERS }, (_, i) => (
          <b key={i} className="ig-em" />
        ))}
      </div>

      <div className="relative z-[5] flex flex-col items-center px-5 pt-[clamp(28px,3.4vw,44px)] text-center">
        <h1 className="v-hero__in v-hero-title mt-2 max-w-[1000px] !text-[clamp(44px,6.5vw,92px)]" style={{ '--d': '90ms' }}>
          Complex systems,
          <br />
          made{' '}
          <span className="font-serif font-normal italic tracking-[-0.02em] text-vio-l">quietly</span>{' '}
          <span className="v-grad">intelligent.</span>
        </h1>

        <p data-quiet className="v-hero__in mt-5 max-w-[560px] text-[clamp(16px,1.5vw,18px)] leading-[1.6] text-fg2" style={{ '--d': '180ms' }}>
          I&rsquo;m Amirhossein Jahangir — a product designer working across UI/UX and design systems with an AI-first
          workflow. Designing since 2020.
        </p>

        <div data-quiet className="v-hero__in mt-7 flex flex-wrap justify-center gap-2.5" style={{ '--d': '260ms' }}>
          <a href="https://calendly.com/apply-jahan/30min" target="_blank" rel="noreferrer" className="v-btn">
            Book a call with me
            <Arrow />
          </a>
          <a href="#work" className="v-btn-ghost">
            See my work
          </a>
        </div>
      </div>

      {/* the stage */}
      <div
        className={`relative mx-auto mt-2 w-full max-w-[1100px] md:-mt-3 ${
          grounded
            ? 'h-[calc(404px+var(--room))] lg:h-[calc(clamp(520px,40vw,560px)-38px+var(--room))]'
            : 'h-[440px] lg:h-[clamp(520px,40vw,560px)]'
        }`}
        style={grounded ? { '--room': `${ROOM[ground]}px` } : undefined}
      >
        <div aria-hidden="true" className={`v-hero__pool${grounded ? ' v-hero__pool--ground' : ''}`} />
        <div data-depth="-4" className={`absolute inset-x-0 z-[2] flex justify-center ${grounded ? 'bottom-[var(--room)]' : 'bottom-0'}`}>
          <div ref={targetRef} className={`v-dotbust${grounded ? ' v-dotbust--ground' : ''}`}>
            <DotBust lit={lit} sectionRef={sectionRef} ground={ground} />
          </div>
        </div>

        <Float depth={14} delay={0} lit={lit} className="left-[4%] top-[8%] hidden md:block">
          <div className="flex items-center justify-between gap-6">
            <p className="text-left text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Palette</p>
            <p className="font-mono text-[10.5px] text-subtle">tokens · v2</p>
          </div>
          <div className="mt-3 flex gap-2">
            {[
              ['#000000', 'Page'],
              ['#5C5C66', 'Subtle'],
              ['#A1A1AA', 'Silver'],
              ['#FFFFFF', 'White'],
            ].map(([hex, name]) => (
              <div key={hex} className="text-left">
                <span
                  className="block size-10 rounded-[10px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
                  style={{ background: hex }}
                />
                <span className="mt-1.5 block text-[10.5px] text-fg2">{name}</span>
                <span className="block font-mono text-[9.5px] text-subtle">{hex}</span>
              </div>
            ))}
          </div>
        </Float>

        <Float depth={22} delay={120} lit={lit} className="bottom-[12%] left-[1%] hidden lg:block">
          <p className="text-left text-[11px] font-medium uppercase tracking-[0.08em] text-muted">AI-first workflow</p>
          <div className="mt-2.5 flex max-w-[236px] flex-wrap gap-1.5">
            {['Claude', 'ChatGPT', 'Higgsfield', 'Cursor', 'Figma'].map((t) => (
              <span key={t} className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[12px] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]">
                {t}
              </span>
            ))}
          </div>
        </Float>

        <Float depth={18} delay={60} lit={lit} className="right-[4%] top-[6%] hidden md:block">
          <div className="flex items-center gap-3">
            <img src={waxSeal} alt="" className="w-11" />
            <div className="text-left leading-tight">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Figma Expert</p>
              <p className="mt-0.5 font-serif text-[17px] italic text-ink">Amirhossein Jahangir</p>
            </div>
          </div>
        </Float>

        <Float depth={26} delay={180} lit={lit} className="bottom-[14%] right-[2%] hidden lg:block">
          <div className="flex items-center gap-3 text-left">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-live/60" />
              <span className="relative size-2 rounded-full bg-live" />
            </span>
            <div className="leading-tight">
              <p className="text-[13.5px] font-medium text-ink">Yerevan, Armenia</p>
              <p className="mt-1 font-mono text-[11.5px] text-muted">{time} local · working remotely</p>
            </div>
          </div>
        </Float>
      </div>
      {picked && <GroundPicker value={ground} onChange={pick} />}
    </section>
  )
}
