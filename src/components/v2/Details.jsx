import { useEffect, useRef, useState } from 'react'
import { CARDS as SLIDES, CARD_W, CARD_H } from './DetailCards'
import { Section, SectionHead } from './Section'
import { Reveal, EASE } from '../motion'

const GAP = 16

function NavBtn({ label, d, onClick, disabled }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-10 items-center justify-center rounded-full bg-white/[0.07] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition hover:bg-white/[0.12] disabled:opacity-30"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

export default function Details() {
  const railRef = useRef(null)
  const [idx, setIdx] = useState(0)
  const [s, setS] = useState(1)

  // cards keep their designed size and scale down to fit narrow screens
  useEffect(() => {
    const fit = () => setS(Math.min(1, (window.innerWidth - 56) / CARD_W))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  const pitch = CARD_W * s + GAP

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const onScroll = () => setIdx(Math.min(SLIDES.length - 1, Math.round(rail.scrollLeft / pitch)))
    rail.addEventListener('scroll', onScroll, { passive: true })
    return () => rail.removeEventListener('scroll', onScroll)
  }, [pitch])

  // a mouse can drag the rail; touch and trackpads already scroll it
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    let x0 = 0
    let left0 = 0
    let down = false
    let dragged = false
    const onDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      down = true
      dragged = false
      x0 = e.clientX
      left0 = rail.scrollLeft
    }
    const onMove = (e) => {
      if (!down) return
      const dx = e.clientX - x0
      if (!dragged && Math.abs(dx) > 6) {
        dragged = true
        rail.style.scrollSnapType = 'none'
        rail.style.cursor = 'grabbing'
      }
      if (dragged) rail.scrollLeft = left0 - dx
    }
    const onUp = () => {
      if (!down) return
      down = false
      if (dragged) {
        rail.style.cursor = ''
        const i = Math.round(rail.scrollLeft / pitch)
        rail.scrollTo({ left: i * pitch, behavior: 'smooth' })
        setTimeout(() => (rail.style.scrollSnapType = ''), 450)
      }
    }
    const onClick = (e) => {
      if (dragged) {
        e.preventDefault()
        e.stopPropagation()
        dragged = false
      }
    }
    rail.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    rail.addEventListener('click', onClick, true)
    return () => {
      rail.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      rail.removeEventListener('click', onClick, true)
    }
  }, [pitch])

  const go = (i) => railRef.current?.scrollTo({ left: Math.max(0, Math.min(SLIDES.length - 1, i)) * pitch, behavior: 'smooth' })

  return (
    <Section id="details" className="!px-0">
      <div className="px-[clamp(20px,4vw,48px)]">
        <SectionHead
          eyebrow="The details"
          title="What makes me"
          em="an exceptional designer?"
          action={
            <div className="flex items-center gap-2.5">
              <NavBtn label="Previous card" d="M10 3.5 5.5 8l4.5 4.5" onClick={() => go(idx - 1)} disabled={idx === 0} />
              <NavBtn label="Next card" d="M6 3.5 10.5 8 6 12.5" onClick={() => go(idx + 1)} disabled={idx === SLIDES.length - 1} />
              <span className="ml-2 font-mono text-[12px] tabular-nums text-muted">
                {String(idx + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
              </span>
            </div>
          }
        >
          It&rsquo;s rarely one thing &mdash; it&rsquo;s a lot of small things that add up. Each card is one of them:
          watch it flip from before to after, or switch it yourself.
        </SectionHead>
      </div>

      <Reveal delay={120}>
        <div
          ref={railRef}
          className="v-nolines mt-12 flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain px-[clamp(20px,4vw,48px)] pb-2"
          style={{
            gap: GAP,
            scrollPaddingLeft: 'clamp(20px,4vw,48px)',
            // run past the frame to the edge of the window
            marginRight: 'min(0px, calc((1240px - 100vw) / 2))',
          }}
          aria-label="Interactive design details"
        >
          {SLIDES.map((Slide, i) => (
            <div
              key={i}
              className="shrink-0 snap-start"
              style={{
                width: CARD_W * s,
                height: CARD_H * s,
                opacity: Math.abs(i - idx) > 2 ? 0.55 : 1,
                transition: `opacity 500ms ${EASE}`,
              }}
            >
              <div style={{ transform: `scale(${s})`, transformOrigin: 'left top', width: CARD_W }}>
                <Slide />
              </div>
            </div>
          ))}
          {/* lets the last card snap to the start */}
          <div aria-hidden="true" className="shrink-0" style={{ width: 'max(1px, calc(100% - 560px))' }} />
        </div>
      </Reveal>

      {/* progress line */}
      <div className="mx-[clamp(20px,4vw,48px)] mt-6 h-px bg-white/[0.08]">
        <div
          className="h-px bg-[linear-gradient(90deg,#71717a,#ffffff)] shadow-[0_0_10px_rgba(255,255,255,0.4)]"
          style={{ width: `${((idx + 1) / SLIDES.length) * 100}%`, transition: `width 600ms ${EASE}` }}
        />
      </div>

      <Reveal className="px-[clamp(20px,4vw,48px)]">
        <div className="mt-[clamp(64px,8vw,104px)] grid gap-6 md:grid-cols-[1.7fr_1fr] md:gap-14">
          <p className="font-display text-[clamp(26px,3.2vw,40px)] font-medium leading-[1.18] tracking-[-0.03em] text-subtle">
            In the age of AI, shipping fast is no longer an advantage. When anything can be replicated in minutes,
            just building something <span className="text-fg2">isn&rsquo;t enough.</span>{' '}
            <span className="text-white">Products that last are built with intent and extraordinary care.</span>
          </p>
          <p className="v-grad self-end font-display text-[22px] font-medium tracking-[-0.02em] md:text-right">
            That&rsquo;s what I focus on.
          </p>
        </div>
      </Reveal>
    </Section>
  )
}
