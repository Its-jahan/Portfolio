import bust from '../assets/bio-bust.webp'
import waxSealBadge from '../assets/Stamped.svg'
import { useEffect, useRef, useState } from 'react'
import { Reveal, reducedMotion } from './motion'

// Reverse-chronological by start date. Every role is remote.
export const timeline = [
  {
    role: 'UI/UX Designer',
    company: 'Blazing Boost',
    dates: 'Aug → Dec 2026',
    note: 'Product and visual design across gaming and SEO pages, plus banners.',
  },
  {
    role: 'UI Designer & Motion Designer',
    company: 'micro1',
    dates: 'May → Dec 2024',
    note: 'UI across the product, dashboard design and prototyping, and motion graphics for marketing.',
  },
  { role: 'Product Designer', company: 'Creator Core', dates: '2023 → 2026' },
  { role: 'Product Designer', company: 'Qclay · Contract', dates: '2023 → 2025' },
  { role: 'Design Lead', company: 'Ace Agency · Freelance', dates: '2022 → 2025' },
  { role: 'Freelance UI/UX Designer', company: 'Self-employed', dates: 'Apr 2020 → Now' },
]

export function StatueGlitch({ decor = true }) {
  const ref = useRef(null)
  const [glitching, setGlitching] = useState(false)
  const [glitchType, setGlitchType] = useState(-1)

  useEffect(() => {
    if (reducedMotion()) return
    const el = ref.current
    if (!el) return

    let timer
    let burst
    let nextType = 0
    const start = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const type = nextType
        nextType = (nextType + 1) % 4
        setGlitchType(type)
        setGlitching(true)
        burst = window.setTimeout(() => setGlitching(false), 980)
        start()
      }, 4000)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) start()
        else {
          window.clearTimeout(timer)
          window.clearTimeout(burst)
          setGlitching(false)
          setGlitchType(-1)
        }
      },
      { threshold: 0.18 },
    )
    io.observe(el)

    return () => {
      io.disconnect()
      window.clearTimeout(timer)
      window.clearTimeout(burst)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={`statue-glitch glitch-type-${glitchType} ${glitching ? 'is-glitching' : ''}`}
      aria-label={`A marble bust of Amirhossein Jahangir with a brief ${decor ? 'neon ' : ''}glitch treatment`}
      role="img"
    >
      {decor && (
        <>
          <div className="statue-glitch__neon" aria-hidden="true">
            <span className="statue-glitch__arrow statue-glitch__arrow--left">↢</span>
            <span className="statue-glitch__arrow statue-glitch__arrow--right">↣</span>
          </div>
          <span className="statue-glitch__crown" aria-hidden="true">♛</span>
        </>
      )}

      <img src={bust} alt="" className="statue-glitch__image statue-glitch__image--base" />
      <img src={bust} alt="" className="statue-glitch__image statue-glitch__image--cyan" />
      <img src={bust} alt="" className="statue-glitch__image statue-glitch__image--magenta" />

      <div className="statue-glitch__slice statue-glitch__slice--one" aria-hidden="true">
        <img src={bust} alt="" className="statue-glitch__image" />
      </div>
      <div className="statue-glitch__slice statue-glitch__slice--two" aria-hidden="true">
        <img src={bust} alt="" className="statue-glitch__image" />
      </div>
      <div className="statue-glitch__slice statue-glitch__slice--three" aria-hidden="true">
        <img src={bust} alt="" className="statue-glitch__image" />
      </div>

      <div className="statue-glitch__scanlines" aria-hidden="true" />
      <div className="statue-glitch__window" aria-hidden="true">
        <span>Necati</span>
        <b>×</b>
        <i />
      </div>
    </div>
  )
}

export default function Bio() {
  return (
    <section id="bio" className="flex w-full flex-col items-center">
      <span className="v-eyebrow mb-8">About</span>
      <Reveal blur={14} y={34} className="relative flex w-full justify-center">
        {/* a violet floor light under the bust */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-6%] left-1/2 h-[46%] w-[min(560px,96%)] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,255,255,0.144),rgba(255,255,255,0.036)_60%,transparent)] blur-[8px]"
        />
        <StatueGlitch />
      </Reveal>

      <div className="mt-[28px] flex flex-col items-center">
        <Reveal delay={100}><div className="flex items-center gap-3">
          <img src={waxSealBadge} alt="" className="w-[60px] shrink-0" />
          <div className="text-left leading-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Figma Expert</p>
            <p className="font-serif text-[19px] italic text-ink">Amirhossein Jahangir</p>
          </div>
        </div></Reveal>

        <p className="mt-[36px] max-w-[500px] text-center text-[clamp(18px,2.2vw,21px)] leading-[1.5] tracking-[-0.02em] text-fg2">
          Product designer working across UI/UX and design systems with an{' '}
          <span className="text-white">AI-first workflow</span>. Designing since 2020 — always on a mission to make
          complex systems feel <span className="font-serif text-[1.08em] italic text-white">quietly intelligent.</span>
        </p>
        <p className="mt-4 inline-flex items-center gap-2 text-center text-[13px] leading-[18px] text-muted">
          <span className="size-1.5 rounded-full bg-live shadow-[0_0_8px_1px_rgba(61,220,132,0.6)]" />
          Based in Yerevan, Armenia · Working remotely
        </p>
      </div>

      <Reveal className="flex w-full justify-center">
        <ul className="v-panel mt-[40px] flex w-full max-w-[560px] flex-col !rounded-[22px] px-5 py-2 sm:px-6">
          {timeline.map((row, i) => (
            <li
              key={`${row.company}-${row.dates}`}
              className={`grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3.5 text-[13px] leading-[18px] sm:gap-x-8 ${
                i < timeline.length - 1 ? 'shadow-[inset_0_-1px_0_rgba(255,255,255,0.075)]' : ''
              }`}
            >
              <span className="text-left font-medium text-ink">{row.role}</span>
              <span className="text-left text-muted">{row.company}</span>
              <span className="whitespace-nowrap text-right font-mono text-[11.5px] text-fg2">{row.dates}</span>
              {row.note && (
                <span className="col-span-3 text-left text-[12px] leading-[17px] text-subtle">{row.note}</span>
              )}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
