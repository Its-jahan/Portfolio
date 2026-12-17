import { useEffect, useRef, useState } from 'react'
import waxSeal from '../assets/Stamped.svg'
import { StatueGlitch } from './Bio'
import { reducedMotion } from './motion'
import { Arrow } from './v2/Section'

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

    // wait for fonts so the layout (and the landing point) has settled
    let started = false
    const go = () => {
      if (started) return
      started = true
      requestAnimationFrame(() => setTimeout(run, 260))
    }
    ;(document.fonts?.ready ?? Promise.resolve()).then(go)
    const fallback = setTimeout(go, 1200)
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
    <div data-depth={depth} className={`absolute z-[4] ${className}`}>
      <div
        className="v-panel v-light !rounded-[18px] bg-[rgba(14,14,19,0.78)] p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_24px_50px_-24px_rgba(0,0,0,0.95)] backdrop-blur-[16px]"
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

export default function Hero() {
  const sectionRef = useRef(null)
  const skyRef = useRef(null)
  const targetRef = useRef(null)
  const [lit, setLit] = useState(false)
  const time = useYerevanTime()
  useStageIgnite(sectionRef, skyRef, targetRef, setLit)
  useParallax(sectionRef)

  return (
    <section ref={sectionRef} className="v-hero relative overflow-hidden" data-lit={lit ? '1' : '0'}>
      {/* backdrop: a bloom from above, the spotlight, the grid floor */}
      <div aria-hidden="true" className="v-hero__bloom" />
      <div aria-hidden="true" className="v-hero__beam" />
      <div aria-hidden="true" className="v-hero__floor">
        <i />
      </div>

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
        <a href="#experience" className="v-hero__in group v-beam inline-flex items-center gap-2.5 rounded-full bg-white/[0.05] py-1.5 pl-2 pr-3.5 text-[13px] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-[14px] transition-colors hover:text-white" style={{ '--d': '0ms' }}>
          <span className="rounded-full bg-vio/25 px-2 py-0.5 text-[11px] font-medium text-vio-l">Now</span>
          Founder at GerdoAI
          <span className="transition-transform duration-500 group-hover:translate-x-0.5">
            <Arrow size={12} />
          </span>
        </a>

        <h1 className="v-hero__in v-hero-title mt-6 max-w-[1000px] !text-[clamp(44px,6.5vw,92px)]" style={{ '--d': '90ms' }}>
          Complex systems,
          <br />
          made{' '}
          <span className="font-serif font-normal italic tracking-[-0.02em] text-vio-l">quietly</span>{' '}
          <span className="v-grad">intelligent.</span>
        </h1>

        <p className="v-hero__in mt-5 max-w-[560px] text-[clamp(16px,1.5vw,18px)] leading-[1.6] text-fg2" style={{ '--d': '180ms' }}>
          I&rsquo;m Amirhossein Jahangir — a product designer working across UI/UX and design systems with an AI-first
          workflow. Designing since 2020.
        </p>

        <div className="v-hero__in mt-7 flex flex-wrap justify-center gap-2.5" style={{ '--d': '260ms' }}>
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
      <div className="relative mx-auto mt-2 h-[440px] w-full max-w-[1100px] md:-mt-3 lg:h-[clamp(520px,40vw,560px)]">
        <div aria-hidden="true" className="v-hero__pool" />
        <div data-depth="-4" className="absolute inset-x-0 bottom-0 z-[2] flex justify-center">
          <div ref={targetRef} className="v-hero__bust origin-bottom">
            <StatueGlitch />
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
              ['#0C0C10', 'Panel'],
              ['#6C5CFF', 'Violet'],
              ['#B3AAFF', 'Lilac'],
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
          <div className="mt-2.5 flex gap-1.5">
            {['Claude', 'n8n', 'Midjourney'].map((t) => (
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
    </section>
  )
}
