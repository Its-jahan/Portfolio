import { useEffect, useRef, useState } from 'react'
import { Section, SectionHead } from './Section'
import { Reveal, EASE, reducedMotion } from '../motion'

const steps = [
  {
    n: '1',
    title: 'Discover',
    body: 'Research and discovery first: who it is for, and what they are trying to get done.',
    icon: 'M7 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0Zm7 3 4 4',
  },
  {
    n: '2',
    title: 'Map the flows',
    body: 'User flows and structure before pixels, so the product makes sense end to end.',
    icon: 'M4 5h5v5H4zM13 12h5v5h-5zM9 7.5h3a2 2 0 0 1 2 2V12',
  },
  {
    n: '3',
    title: 'Design & prototype',
    body: 'High-fidelity screens and a working prototype, built on reusable components.',
    icon: 'M4 16 14 6l2 2L6 18H4zM12 8l2 2',
  },
  {
    n: '4',
    title: 'Review often',
    body: 'You see progress every few days, not just once at the end.',
    icon: 'M4 11a7 7 0 1 0 2-5M4 4v3h3M11 8v3l2 2',
  },
]

export default function Process() {
  const [on, setOn] = useState(0)
  const [hover, setHover] = useState(false)
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // the light walks from step to step while the row is on screen
  useEffect(() => {
    if (!seen || hover || reducedMotion()) return
    const t = setInterval(() => setOn((i) => (i + 1) % steps.length), 2600)
    return () => clearInterval(t)
  }, [seen, hover])

  return (
    <Section id="process">
      <SectionHead eyebrow="How I work" title="Every project," em="in four steps.">
        The same rhythm on every project, whether it is a dashboard, a landing page or an app.
      </SectionHead>

      <Reveal delay={120}>
        <div
          ref={ref}
          className="mt-14 grid overflow-hidden rounded-[24px] shadow-[0_0_0_1px_rgba(255,255,255,0.075)] sm:grid-cols-2 lg:grid-cols-4"
          onMouseLeave={() => setHover(false)}
        >
          {steps.map((st, i) => {
            const lit = i === on
            return (
              <button
                key={st.n}
                type="button"
                onMouseEnter={() => {
                  setHover(true)
                  setOn(i)
                }}
                onFocus={() => setOn(i)}
                onClick={() => setOn(i)}
                aria-pressed={lit}
                className="group relative flex min-h-[250px] flex-col lg:min-h-[340px] justify-between overflow-hidden border-white/[0.075] bg-panel p-6 text-left [&:not(:last-child)]:border-b sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:[&:not(:last-child)]:border-r"
              >
                {/* the numeral: dim, with a lit copy (glow baked in) that fades over it when its turn comes;
                    only opacity changes, so the big glyph is never repainted */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 right-3 select-none font-display text-[200px] font-semibold leading-none tracking-[-0.06em]"
                  style={{
                    color: 'transparent',
                    backgroundImage: 'linear-gradient(180deg,rgba(255,255,255,0.09) 10%,transparent 85%)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                  }}
                >
                  {st.n}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 right-3 select-none font-display text-[200px] font-semibold leading-none tracking-[-0.06em] will-change-[opacity]"
                  style={{
                    color: 'transparent',
                    backgroundImage: 'linear-gradient(180deg,#fff 10%,rgba(255,255,255,0.413) 55%,transparent 92%)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    filter: 'drop-shadow(0 0 24px rgba(255,255,255,0.225))',
                    opacity: lit ? 1 : 0,
                    transition: `opacity 700ms ${EASE}`,
                  }}
                >
                  {st.n}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_80%_0%,rgba(255,255,255,0.099),transparent_70%)]"
                  style={{ opacity: lit ? 1 : 0, transition: `opacity 700ms ${EASE}` }}
                />

                <span
                  className={`relative flex size-10 items-center justify-center rounded-[12px] transition-colors duration-500 ${
                    lit ? 'bg-white text-black shadow-[0_8px_22px_-8px_rgba(255,255,255,0.45)]' : 'bg-white/[0.06] text-fg2'
                  }`}
                >
                  <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                    <path d={st.icon} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>

                <span className="relative mt-14 block lg:mt-24">
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-subtle">0{st.n}</span>
                    <span className={`text-[18px] font-medium tracking-[-0.02em] transition-colors duration-500 ${lit ? 'text-white' : 'text-fg2'}`}>
                      {st.title}
                    </span>
                  </span>
                  <span className="mt-2 block min-h-[4.65em] text-[14px] leading-[1.55] text-muted">{st.body}</span>
                </span>

                {/* a hairline that fills while it is this step's turn */}
                <span className="absolute inset-x-0 bottom-0 h-px bg-white/[0.04]">
                  {/* scaleX, not width: the fill never makes the page lay out again */}
                  <span
                    className="block h-px origin-left bg-[linear-gradient(90deg,#71717a,#ffffff)]"
                    style={{
                      transform: `scaleX(${lit ? 1 : 0})`,
                      transition: lit && !hover ? 'transform 2600ms linear' : `transform 400ms ${EASE}`,
                    }}
                  />
                </span>
              </button>
            )
          })}
        </div>
      </Reveal>
    </Section>
  )
}
