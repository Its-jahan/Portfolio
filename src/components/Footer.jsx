import { useEffect, useRef } from 'react'
import signature from '../assets/signature.svg'
import { Reveal } from './motion'

const WORD = 'JAHAN'
const FALL = 820 // the ball of light falling onto the word
const OPEN = 640 // the light spreading from the middle to both ends
const EMBERS = 10

/* Ignite: when the wordmark comes into view, a ball of light drops onto it,
   flashes, and the light runs out from the middle to both ends. Transform and
   opacity only, through the Web Animations API, so nothing runs per frame. */
function useIgnite(footerRef, wordRef, artRef, skyRef) {
  useEffect(() => {
    const ft = footerRef.current
    const word = wordRef.current
    const art = artRef.current
    const sky = skyRef.current
    if (!ft || !word || !art || !sky) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let anims = []
    let state = 'idle'
    let timer = 0

    const dark = () => {
      clearTimeout(timer)
      anims.forEach((a) => a.cancel())
      anims = []
      state = 'idle'
      art.classList.remove('run', 'lit')
      sky.classList.remove('run')
    }
    const done = () => {
      state = 'lit'
      art.classList.add('lit')
      art.classList.remove('run')
      sky.classList.remove('run')
      anims.forEach((a) => a.cancel())
      anims = []
    }
    const an = (el, frames, opts) => {
      const a = el.animate(frames, { fill: 'both', ...opts })
      anims.push(a)
      return a
    }

    const start = () => {
      dark()
      state = 'run'
      art.classList.add('run')
      sky.classList.add('run')

      const F = ft.getBoundingClientRect()
      const w = word.getBoundingClientRect()
      const ww = w.width
      const hx = w.left - F.left + ww / 2
      // where the light lands: the top edge of the letters
      const hy = w.top - F.top + w.height * 0.2
      const room = hy + F.top - 96
      const top = Math.max(64, 120 - F.top)
      const dy = hy - top
      const P =
        room < 190
          ? [[hx + ww * 0.5 + 120, hy + 64], [hx + ww * 0.44, hy + 10], [hx + ww * 0.16, hy - 34], [hx, hy]]
          : [[hx + ww * (dy > 210 ? 0.3 : 0.45), top], [hx + ww * 0.18, top + dy * 0.16], [hx + ww * 0.015, hy - Math.max(110, dy * 0.5)], [hx, hy]]
      const bez = (t) => {
        const u = 1 - t
        return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i])
      }

      // the path, sampled once: it hangs in the blur for a moment, then falls faster and faster
      const K = 48
      const halo = []
      const core = []
      const tail = []
      let pv = bez(0)
      for (let i = 0; i <= K; i++) {
        const t = i / K
        const m = t < 0.16 ? 0 : Math.pow((t - 0.16) / 0.84, 2.1)
        const [x, y] = bez(m)
        const v = Math.hypot(x - pv[0], y - pv[1])
        const a = Math.atan2(y - pv[1], x - pv[0])
        const f = Math.min(1, Math.max(0, (t - 0.08) / 0.62))
        const e = f * f * (3 - 2 * f)
        const T = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
        halo.push({ offset: t, transform: `${T} scale(${(1.5 - 1.12 * e).toFixed(3)})`, opacity: (Math.min(1, t / 0.22) * (0.2 + 0.75 * e)).toFixed(3) })
        core.push({ offset: t, transform: `${T} scale(${(0.5 + 0.5 * e).toFixed(3)})`, opacity: (e * e).toFixed(3) })
        tail.push({ offset: t, transform: `${T} rotate(${a.toFixed(3)}rad) scaleX(${Math.min(1, v / 14).toFixed(3)})`, opacity: (Math.max(0, (t - 0.4) / 0.6) * 0.9).toFixed(3) })
        pv = [x, y]
      }
      const q = (c) => sky.querySelector(c)
      const L = { duration: FALL, easing: 'linear' }
      an(q('.ig-halo'), [...halo.slice(0, -1), { ...halo[K], opacity: 0 }], L)
      an(q('.ig-core'), [...core.slice(0, -1), { ...core[K], opacity: 0 }], L)
      an(q('.ig-tail'), [...tail.slice(0, -1), { ...tail[K], opacity: 0 }], L)

      const at = `translate(${hx.toFixed(1)}px,${hy.toFixed(1)}px)`
      const HIT = FALL - 20
      an(q('.ig-flash'), [{ transform: `${at} scale(.12)`, opacity: 0 }, { transform: `${at} scale(.3)`, opacity: 0.95, offset: 0.12 }, { transform: `${at} scale(1)`, opacity: 0 }], { duration: 520, delay: HIT, easing: 'cubic-bezier(.2,.7,.3,1)' })
      an(q('.ig-pop'), [{ transform: `${at} scale(.3)`, opacity: 1 }, { transform: `${at} scale(1)`, opacity: 0 }], { duration: 360, delay: HIT, easing: 'ease-out', fill: 'forwards' })
      an(q('.ig-line'), [{ transform: `${at} scaleX(.05)`, opacity: 0.9 }, { transform: `${at} scaleX(${((ww / 900) * 0.9).toFixed(3)})`, opacity: 0 }], { duration: 520, delay: HIT, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' })
      sky.querySelectorAll('.ig-em').forEach((el) => {
        const a = -Math.PI * (0.1 + 0.8 * Math.random())
        const v = 46 + 96 * Math.random()
        const X = Math.cos(a) * v * 1.3
        const Y = Math.sin(a) * v * 0.8
        const sc = 0.5 + 0.6 * Math.random()
        an(
          el,
          [
            { transform: `${at} scale(${sc})`, opacity: 1 },
            { transform: `translate(${(hx + X).toFixed(1)}px,${(hy + Y).toFixed(1)}px) scale(${sc})`, opacity: 0.8, offset: 0.5 },
            { transform: `translate(${(hx + X * 1.35).toFixed(1)}px,${(hy + Y * 0.75 + 34).toFixed(1)}px) scale(${sc * 0.5})`, opacity: 0 },
          ],
          { duration: 520 + 260 * Math.random(), delay: HIT, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' },
        )
      })

      // the light runs from the middle to both ends
      const p = (c) => art.querySelector(c)
      const O = { duration: OPEN, delay: HIT, easing: 'cubic-bezier(.22,.7,.3,1)' }
      an(p('.ig-a'), [{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: HIT - 20 })
      an(p('.ig-l'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], O)
      an(p('.ig-r'), [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], O)
      an(p('.ig-g'), [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 0.9, offset: 0.45 }, { opacity: 0 }], { duration: OPEN + 240, delay: HIT - 20, easing: 'linear' })
      timer = setTimeout(done, HIT + OPEN + 340)
    }

    // reached: the top of the word is on screen. Left again: it goes dark, ready for the next time
    const check = () => {
      const r = word.getBoundingClientRect()
      const vh = window.innerHeight
      if (state === 'idle') {
        if (r.top < vh * 0.9 && r.bottom > 60) {
          if (reduce) {
            state = 'lit'
            art.classList.add('lit')
          } else start()
        }
      } else if (r.top > vh + 40) dark()
    }

    let seen = false
    const io = new IntersectionObserver(
      (es) => {
        seen = es[0].isIntersecting
        check()
      },
      { rootMargin: '60px 0px', threshold: [0, 0.05, 0.2, 0.4] },
    )
    io.observe(word)
    let tick = false
    const onScroll = () => {
      if (tick || (!seen && state === 'idle')) return
      tick = true
      requestAnimationFrame(() => {
        tick = false
        check()
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    let raf = requestAnimationFrame(() => (raf = requestAnimationFrame(check)))

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
      dark()
    }
  }, [footerRef, wordRef, artRef, skyRef])
}

const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jahan-amir/', external: true },
  { label: 'GitHub', href: 'https://github.com/Its-jahan', external: true },
  { label: 'Book a call', href: 'https://calendly.com/apply-jahan/30min', external: true },
  { label: 'Download my CV', href: '/amirhossein-jahangir-cv.pdf', download: 'Amirhossein-Jahangir-CV.pdf' },
]

const columns = [
  {
    title: 'Home',
    links: [
      { label: 'Selected work', href: '/#work' },
      { label: 'The details', href: '/#details' },
      { label: 'Process', href: '/#process' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'Capabilities', href: '/#services' },
      { label: 'Experience', href: '/#experience' },
      { label: 'FAQ', href: '/#faq' },
    ],
  },
  {
    title: 'Work',
    links: [
      { label: 'All works', href: '/works' },
      { label: 'Web2get', href: '/works/web2get' },
      { label: 'Opo finance', href: '/works/opo-finance' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'Email', href: '/#contact' },
      { label: 'Book a call', href: 'https://calendly.com/apply-jahan/30min', external: true },
    ],
  },
]

const ext = (l) => ({
  ...(l.external ? { target: '_blank', rel: 'noreferrer' } : {}),
  ...(l.download ? { download: l.download } : {}),
})

export default function Footer() {
  const footerRef = useRef(null)
  const wordRef = useRef(null)
  const artRef = useRef(null)
  const skyRef = useRef(null)
  useIgnite(footerRef, wordRef, artRef, skyRef)

  return (
    <footer ref={footerRef} className="relative overflow-hidden bg-black">
      {/* the light that falls onto the wordmark */}
      <div ref={skyRef} className="ig-s" aria-hidden="true">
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

      <div className="v-frame">
        <div className="v-sec !pb-10 text-center">
          <Reveal>
            <span className="v-eyebrow">
              <span className="size-1.5 rounded-full bg-live shadow-[0_0_8px_1px_rgba(61,220,132,0.6)]" />
              Ready when you are
            </span>
            <h2 className="mx-auto mt-6 font-condensed text-[clamp(52px,8.4vw,104px)] font-medium uppercase leading-[0.88] tracking-[-0.03em] text-white">
              Let&rsquo;s design
              <br />
              <span className="text-subtle">what&rsquo;s next.</span>
            </h2>
            <p className="v-lede mx-auto mt-6 max-w-[420px]">
              Product design, UI/UX and design systems with an AI-first workflow — remote, from Yerevan, Armenia.
            </p>
            <a href="https://calendly.com/apply-jahan/30min" target="_blank" rel="noreferrer" className="v-btn mt-7">
              Book a call with me
            </a>
          </Reveal>
        </div>

        {/* the wordmark: dim until the light reaches it */}
        <div className="relative z-[2] flex justify-center" aria-hidden="true">
          <div ref={wordRef} className="ig-word relative select-none">
            <span className="ig-dim">{WORD}</span>
            <div ref={artRef} className="ig-art">
              <i className="ig-a">
                <span className="ig-text">{WORD}</span>
                <span className="ig-text ig-fog">{WORD}</span>
              </i>
              <i className="ig-g">
                <span className="ig-text ig-text--glow">{WORD}</span>
              </i>
              <i className="ig-l" />
              <i className="ig-r" />
            </div>
          </div>
        </div>

        <div className="relative z-[3] -mt-[clamp(18px,3vw,44px)] grid grid-cols-2 bg-black/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[2px] lg:grid-cols-4">
          {socials.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              {...ext(l)}
              className={`group flex items-center justify-between border-white/[0.07] px-[clamp(20px,3vw,28px)] py-4 text-[14px] font-medium text-fg2 transition-colors hover:bg-white/[0.03] hover:text-white ${
                i % 2 === 0 ? 'border-r' : ''
              } ${i < 2 ? 'border-b lg:border-b-0' : ''} ${i === 1 ? 'lg:border-r' : ''}`}
            >
              {l.label}
              <span className="transition-transform duration-500 group-hover:-rotate-45">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </a>
          ))}
        </div>

        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-10 px-[clamp(20px,3vw,28px)] py-12 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] lg:grid-cols-4"
        >
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col gap-3.5">
              <p className="v-eyebrow !text-[11px]">{col.title}</p>
              {col.links.map((l) => (
                <a key={l.label} href={l.href} {...ext(l)} className="text-[14px] text-fg2 transition-colors duration-300 hover:text-white">
                  {l.label}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4 px-[clamp(20px,3vw,28px)] py-5 text-[12px] text-subtle shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
          <span className="flex items-center gap-4">
            <img src={signature} alt="Jahan" className="h-8 w-auto opacity-60 invert" />
            <span>© {new Date().getFullYear()} Amirhossein Jahangir</span>
          </span>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="v-btn-ghost v-btn-ghost--sm !h-[30px] !text-[12px]"
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}
