import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { reducedMotion } from '../motion'

/* The details rail: each card is one small craft decision, shown as a live before / after.
   While a card is on screen it plays its own little loop and flips from "before" to "after"
   on its own; picking a side stops the flipping and leaves the choice to the visitor. */

export const CARD_W = 524
export const CARD_H = 336
const PERIOD = 3200
const SPRING = 'cubic-bezier(.34,1.56,.64,1)'
const OUT = 'cubic-bezier(.16,1,.3,1)'

function useInView(ref, threshold = 0.55) {
  const [v, setV] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold])
  return v
}

/* a timer loop over a list of phase durations, only while `live` */
function usePhases(live, durations, rest) {
  const [p, setP] = useState(rest)
  useEffect(() => {
    if (!live) {
      setP(rest)
      return
    }
    const id = setTimeout(() => setP((v) => (v + 1) % durations.length), durations[p])
    return () => clearTimeout(id)
  }, [live, p, durations, rest])
  return p
}

function Segmented({ options, value, onChange }) {
  const refs = useRef([])
  const [thumb, setThumb] = useState(null)
  useLayoutEffect(() => {
    const measure = () => {
      const b = refs.current[value]
      if (b) setThumb({ x: b.offsetLeft, w: b.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
  }, [value, options])
  return (
    <div role="radiogroup" className="relative flex rounded-full bg-white/[0.05] p-1 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]">
      <span
        aria-hidden="true"
        className="absolute bottom-1 top-1 rounded-full bg-white shadow-[0_8px_20px_-8px_rgba(255,255,255,0.55)]"
        style={{
          left: thumb ? thumb.x : 4,
          width: thumb ? thumb.w : 0,
          transition: `left 560ms ${SPRING}, width 560ms ${SPRING}`,
        }}
      />
      {options.map((o, i) => (
        <button
          key={o}
          ref={(el) => (refs.current[i] = el)}
          type="button"
          role="radio"
          aria-checked={value === i}
          onClick={() => onChange(i)}
          className={`relative z-[1] whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-300 ${
            value === i ? 'text-black' : 'text-fg2 hover:text-white'
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

function Card({ n, title, options, captions, demo: Demo }) {
  const ref = useRef(null)
  const seen = useInView(ref)
  const [state, setState] = useState(0)
  const [manual, setManual] = useState(false)
  const still = reducedMotion()
  const auto = seen && !manual && !still
  useEffect(() => {
    if (!auto) return
    const id = setTimeout(() => setState((v) => (v + 1) % options.length), PERIOD)
    return () => clearTimeout(id)
  }, [auto, state, options.length])

  return (
    <div
      ref={ref}
      className="v-light flex shrink-0 flex-col overflow-hidden rounded-[20px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.075),0_30px_60px_-30px_rgba(0,0,0,0.95)]"
      style={{ width: CARD_W, height: CARD_H }}
    >
      <div className="relative flex-1 overflow-hidden">
        <div className="absolute inset-x-5 top-4 z-[2] flex items-center justify-between">
          <p className="flex items-baseline gap-2.5">
            <span className="font-mono text-[11px] text-subtle">{String(n).padStart(2, '0')}</span>
            <span className="text-[13.5px] font-medium tracking-[-0.01em] text-fg2">{title}</span>
          </p>
          <span
            className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-subtle transition-opacity duration-500"
            style={{ opacity: auto ? 1 : 0 }}
            aria-hidden="true"
          >
            <span className="dc-live size-1.5 rounded-full bg-white" />
            Auto
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-11 top-11 flex items-center justify-center">
          <Demo s={state} live={seen && !still} />
        </div>

        <p key={state} className="dc-cap absolute inset-x-6 bottom-4 text-center text-[12.5px] leading-[18px] text-muted">
          {captions[state]}
        </p>
      </div>

      <div className="relative flex h-[64px] shrink-0 items-center justify-center border-t border-white/[0.06] bg-white/[0.02] px-5">
        {auto && (
          <span
            key={state}
            aria-hidden="true"
            className="dc-progress absolute left-0 top-[-1px] h-px w-full origin-left bg-white/70"
            style={{ animationDuration: `${PERIOD}ms` }}
          />
        )}
        <Segmented
          options={options}
          value={state}
          onChange={(i) => {
            setManual(true)
            setState(i)
          }}
        />
      </div>
    </div>
  )
}

function Chip({ children, className = '', style }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] ${className}`}
      style={style}
    >
      {children}
    </span>
  )
}

const dashH = 'repeating-linear-gradient(90deg,rgba(255,255,255,0.22) 0 4px,transparent 4px 8px)'
const dashV = 'repeating-linear-gradient(180deg,rgba(255,255,255,0.22) 0 4px,transparent 4px 8px)'

/* ── 1 · Optical alignment ─────────────────────────────────────────── */
function Optical({ s }) {
  const on = s === 1
  const k = 52 / 40
  return (
    <div className="relative flex h-full w-[320px] flex-col items-center justify-center gap-4">
      <span aria-hidden="true" className="absolute inset-x-0 top-[calc(50%-18px)] h-px" style={{ background: dashH }} />
      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px" style={{ background: dashV }} />
      <div className="relative grid size-[118px] place-items-center rounded-full bg-[linear-gradient(180deg,#ffffff,#e2e2e7)] shadow-[0_20px_44px_-18px_rgba(255,255,255,0.4),inset_0_-3px_8px_rgba(0,0,0,0.12)]">
        <span aria-hidden="true" className="absolute inset-y-4 left-1/2 z-[2] w-px bg-[#8a8a96]" />
        <div className="relative" style={{ transform: `translateX(${on ? 4 : 0}px)`, transition: `transform 900ms ${SPRING}` }}>
          <svg width="52" height="52" viewBox="0 0 40 40" aria-hidden="true">
            <path d="M10.5 8.5 29.5 20 10.5 31.5Z" fill="#0b0b0e" stroke="#0b0b0e" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          {/* the glyph's box */}
          <span
            aria-hidden="true"
            className="absolute rounded-[2px] outline outline-1 outline-dashed outline-black/30"
            style={{ left: 9 * k, top: 7 * k, width: 22 * k, height: 26 * k }}
          />
          {/* its visual centre */}
          <span
            aria-hidden="true"
            className="absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_1.5px_#0b0b0e]"
            style={{ left: 16.83 * k, top: 26 }}
          />
        </div>
      </div>
      <Chip>{on ? 'Δx +4px · weight on axis' : 'Δx 0 · box on axis'}</Chip>
    </div>
  )
}

/* ── 2 · Concentric corners ────────────────────────────────────────── */
function Concentric({ s }) {
  const R = 34
  const P = 14
  const r = s ? R - P : R
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <div className="h-[132px] w-[250px] bg-[#1d1d23] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]" style={{ borderRadius: R, padding: P }}>
          <div
            className="relative h-full w-full bg-[linear-gradient(160deg,#f6f6f8,#8e8e98)]"
            style={{ borderRadius: r, transition: `border-radius 900ms ${SPRING}` }}
          >
            <span className="absolute left-3 top-2.5 font-mono text-[11px] font-medium text-black/60">r {r}</span>
          </div>
        </div>
        <span className="absolute -left-2 -top-3 rounded-full bg-[#2a2a31] px-2 py-0.5 font-mono text-[10.5px] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]">
          R {R}
        </span>
      </div>
      <Chip>{s ? `inner ${R - P} = outer ${R} − padding ${P}` : `inner ${R} = outer ${R}`}</Chip>
    </div>
  )
}

/* ── 3 · Easing ────────────────────────────────────────────────────── */
function Easing({ s, live }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!live) return
    const id = setInterval(() => setOn((v) => !v), 1300)
    return () => clearInterval(id)
  }, [live])
  const spring = s === 1
  return (
    <div className="flex items-center gap-9">
      <button
        type="button"
        aria-label="Flip the switch"
        aria-pressed={on}
        onClick={() => setOn((v) => !v)}
        className="relative h-[56px] w-[100px] shrink-0 rounded-full transition-colors duration-300"
        style={{ background: on ? '#f4f4f6' : 'rgba(255,255,255,0.1)' }}
      >
        <span
          className="absolute left-[6px] top-[6px] size-[44px] rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
          style={{
            background: on ? '#0b0b0e' : '#f4f4f6',
            transform: `translateX(${on ? 44 : 0}px)`,
            transition: `${spring ? `transform 700ms ${SPRING}` : 'transform 300ms linear'}, background-color 300ms`,
          }}
        />
      </button>
      <div className="flex flex-col items-center gap-2">
        <svg width="150" height="96" viewBox="0 0 150 96" aria-hidden="true" className="overflow-visible">
          <path d="M8 88H142M8 88V6" stroke="rgba(255,255,255,0.14)" />
          <path d="M8 18H142" stroke="rgba(255,255,255,0.1)" strokeDasharray="3 4" />
          <path
            d="M8 88 L142 18"
            pathLength="1"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="1"
            style={{ strokeDashoffset: spring ? 1 : 0, opacity: spring ? 0.2 : 1, transition: `stroke-dashoffset 800ms ${OUT}, opacity 400ms` }}
          />
          <path
            d="M8 88 C 40 -6, 62 6, 82 14 S 118 20, 142 18"
            pathLength="1"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="1"
            style={{ strokeDashoffset: spring ? 0 : 1, opacity: spring ? 1 : 0.2, transition: `stroke-dashoffset 800ms ${OUT}, opacity 400ms` }}
          />
        </svg>
        <Chip>{spring ? 'spring · 700ms' : 'linear · 300ms'}</Chip>
      </div>
    </div>
  )
}

/* ── 4 · State changes ─────────────────────────────────────────────── */
const BTN_PHASES = [1100, 1300, 1500]
function ButtonMorph({ s, live }) {
  const auto = usePhases(live, BTN_PHASES, 0)
  const [step, setStep] = useState(null)
  const p = step ?? auto
  useEffect(() => setStep(null), [live])
  const m = [useRef(null), useRef(null), useRef(null)]
  const [ws, setWs] = useState([160, 48, 120])
  useLayoutEffect(() => {
    const measure = () => setWs(m.map((r, i) => (i === 1 ? 48 : r.current?.offsetWidth || 120)))
    measure()
    document.fonts?.ready.then(measure)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const morph = s === 1
  const parts = [
    <span key="a">Save changes</span>,
    <span key="b" className="dc-spin block size-[18px] rounded-full border-2 border-black/15 border-t-black" />,
    <span key="c" className="flex items-center gap-2">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M3.5 8.5l3 3 6-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          strokeDasharray="1"
          style={{ strokeDashoffset: p === 2 || !morph ? 0 : 1, transition: morph ? `stroke-dashoffset 500ms ${OUT} 120ms` : 'none' }}
        />
      </svg>
      Saved
    </span>,
  ]
  return (
    <div className="flex flex-col items-center gap-5">
      <button
        type="button"
        onClick={() => setStep((p + 1) % 3)}
        aria-label="Step through the button states"
        className="relative h-[48px] overflow-hidden rounded-full bg-[linear-gradient(180deg,#ffffff,#e7e7ec)] text-[15px] font-semibold text-black shadow-[0_10px_28px_-12px_rgba(255,255,255,0.5)]"
        style={{ width: ws[p], transition: morph ? `width 560ms ${OUT}` : 'none' }}
      >
        {parts.map((c, i) => (
          <span
            key={i}
            className="absolute inset-0 flex items-center justify-center whitespace-nowrap"
            style={{
              opacity: p === i ? 1 : 0,
              transform: morph && p !== i ? `translateY(${i < p ? -12 : 12}px)` : 'none',
              filter: morph && p !== i ? 'blur(5px)' : 'none',
              transition: morph ? `opacity 360ms ${OUT}, transform 460ms ${OUT}, filter 360ms ${OUT}` : 'none',
            }}
          >
            {c}
          </span>
        ))}
      </button>
      {/* widths to ease between */}
      <span aria-hidden="true" className="pointer-events-none invisible absolute flex">
        {parts.map((c, i) => (
          <span key={i} ref={m[i]} className="flex whitespace-nowrap px-7 text-[15px] font-semibold">
            {c}
          </span>
        ))}
      </span>
      <div className="flex items-center gap-3 font-mono text-[11px]">
        {['Idle', 'Loading', 'Saved'].map((t, i) => (
          <span key={t} className="flex items-center gap-1.5 transition-colors duration-300" style={{ color: p === i ? '#fff' : '#5c5c66' }}>
            <span className="size-1.5 rounded-full transition-colors duration-300" style={{ background: p === i ? '#fff' : '#303037' }} />
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ── 5 · Hit targets ───────────────────────────────────────────────── */
const HIT_PHASES = [400, 900, 260, 1500]
function HitArea({ s, live }) {
  const ph = usePhases(live, HIT_PHASES, 3)
  const big = s === 1
  const gone = big && ph === 3
  // the close glyph sits at (254, 62); the click lands 14px off it, outside the glyph but inside 44 × 44
  const at = ph >= 1 ? { x: 266, y: 72 } : { x: 300, y: 150 }
  return (
    <div className="relative h-[170px] w-[320px]">
      <div
        className="absolute left-[20px] top-[34px] flex h-[56px] w-[260px] items-center gap-3 rounded-[16px] bg-[#1c1c22] px-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),0_16px_36px_-18px_rgba(0,0,0,0.9)]"
        style={{
          opacity: gone ? 0 : 1,
          transform: gone ? 'translateX(28px) scale(0.97)' : 'none',
          transition: `opacity 420ms ${OUT}, transform 520ms ${OUT}`,
        }}
      >
        <span className="grid size-6 place-items-center rounded-full bg-white text-black">
          <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-[14px] font-medium text-ink">Changes saved</span>
        <span className="relative ml-auto grid size-[14px] place-items-center text-muted">
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1.5 1.5l7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span
            aria-hidden="true"
            className="absolute -inset-[15px] rounded-[12px] border border-dashed border-white/45 bg-white/[0.04]"
            style={{ opacity: big ? 1 : 0, transform: big ? 'scale(1)' : 'scale(0.4)', transition: `opacity 400ms ${OUT}, transform 600ms ${SPRING}` }}
          />
          <span aria-hidden="true" className="absolute inset-0 rounded-[3px] outline outline-1 outline-dashed outline-white/40" style={{ opacity: big ? 0 : 1, transition: 'opacity 300ms' }} />
        </span>
      </div>
      <Chip className="absolute left-[20px] top-[112px]">
        {big ? 'target 44 × 44' : 'target 14 × 14'}
      </Chip>

      {/* the click */}
      {ph >= 2 && live && (
        <span
          key={`${ph}-${s}`}
          aria-hidden="true"
          className="dc-ripple absolute size-8 rounded-full border border-white/70"
          style={{ left: at.x - 16, top: at.y - 16 }}
        />
      )}
      {!big && ph === 3 && live && (
        <span className="dc-cap absolute font-mono text-[11px] text-muted" style={{ left: at.x - 58, top: at.y + 22 }}>
          missed
        </span>
      )}
      <svg
        aria-hidden="true"
        width="20"
        height="22"
        viewBox="0 0 20 22"
        className="absolute drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]"
        style={{
          left: at.x,
          top: at.y,
          transform: ph === 2 ? 'scale(0.86)' : 'none',
          transformOrigin: '0 0',
          transition: `left 900ms ${OUT}, top 900ms ${OUT}, transform 160ms`,
        }}
      >
        <path d="M1.5 1.5v16l4.2-4 2.8 6.4 3-1.3-2.8-6.3h6z" fill="#fff" stroke="#0b0b0e" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

/* ── 6 · Layout shift ──────────────────────────────────────────────── */
const SHIFT_PHASES = [1100, 2000]
function LayoutShift({ s, live }) {
  const loaded = usePhases(live, SHIFT_PHASES, 1) === 1
  const reserve = s === 1
  const bar = 'h-[7px] rounded-full bg-white/[0.12]'
  return (
    <div className="flex h-full w-[300px] items-start justify-center pt-1">
      <div className="relative w-[250px] rounded-[16px] bg-[#18181d] p-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
        <div className="flex items-center gap-2.5">
          <span className="size-[22px] rounded-full bg-white/[0.16]" />
          <span className={`${bar} w-[96px]`} />
        </div>
        <div
          className="relative mt-2 overflow-hidden rounded-[10px]"
          style={{ height: reserve || loaded ? 64 : 0, marginTop: reserve || loaded ? 8 : 0 }}
        >
          {reserve && <div className="dc-shimmer absolute inset-0 bg-white/[0.06]" style={{ opacity: loaded ? 0 : 1, transition: 'opacity 400ms' }} />}
          <div
            className="absolute inset-0 bg-[linear-gradient(135deg,#3b3b45,#cfcfd6)]"
            style={{ opacity: loaded ? 1 : 0, transition: reserve ? `opacity 600ms ${OUT}` : 'none' }}
          >
            <svg viewBox="0 0 250 64" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <circle cx="196" cy="20" r="9" fill="rgba(255,255,255,0.85)" />
              <path d="M0 64 70 22l40 26 36-18 104 34z" fill="rgba(11,11,14,0.55)" />
            </svg>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-1.5">
          <span className={`${bar} w-full`} />
          <span className={`${bar} w-[70%]`} />
        </div>
        {!reserve && loaded && live && (
          <span key={String(loaded)} className="dc-jump absolute -right-[64px] top-[64px] font-mono text-[11px] text-fg2">
            ↓ 72px
          </span>
        )}
      </div>
    </div>
  )
}

/* ── 7 · Stagger ───────────────────────────────────────────────────── */
const STAGGER_PHASES = [2000, 380]
function Stagger({ s, live }) {
  const show = usePhases(live, STAGGER_PHASES, 0) === 0
  const lead = s === 1
  return (
    <div className="flex w-[270px] flex-col gap-2">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-[12px] bg-[#18181d] px-3 py-2.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]"
          style={{
            opacity: show ? 1 : 0,
            transform: show ? 'none' : 'translateY(14px) scale(0.98)',
            filter: show ? 'none' : 'blur(6px)',
            transition: show
              ? lead
                ? `opacity 560ms ${OUT} ${i * 80}ms, transform 680ms ${SPRING} ${i * 80}ms, filter 560ms ${OUT} ${i * 80}ms`
                : 'opacity 200ms linear, transform 200ms linear, filter 200ms linear'
              : 'opacity 160ms linear, transform 160ms linear, filter 160ms linear',
          }}
        >
          <span className="size-[18px] shrink-0 rounded-full bg-white/[0.18]" />
          <span className="h-[7px] rounded-full bg-white/[0.14]" style={{ width: [120, 150, 104, 136][i] }} />
        </div>
      ))}
    </div>
  )
}

/* ── 8 · Text wrapping ─────────────────────────────────────────────── */
function Balance({ s }) {
  const text = 'The details nobody notices are the ones everybody feels.'
  const copy = (wrap, on) => (
    <p
      className="absolute inset-0 font-display text-[25px] font-medium leading-[1.18] tracking-[-0.03em] text-ink"
      style={{ textWrap: wrap, opacity: on ? 1 : 0, filter: on ? 'none' : 'blur(6px)', transition: `opacity 500ms ${OUT}, filter 500ms ${OUT}` }}
      aria-hidden={!on}
    >
      {text}
    </p>
  )
  return (
    <div className="relative h-[92px] w-[304px]">
      <span aria-hidden="true" className="absolute -inset-y-3 -right-3 w-px" style={{ background: dashV }} />
      {copy('wrap', s === 0)}
      {copy('balance', s === 1)}
    </div>
  )
}

export const CARDS = [
  {
    title: 'Optical alignment',
    options: ['Geometric', 'Optical'],
    captions: ['Centred by its box, the triangle still looks off to the left.', 'Centred by its weight: 4px to the right, and it finally looks centred.'],
    demo: Optical,
  },
  {
    title: 'Concentric corners',
    options: ['Same radius', 'Concentric'],
    captions: ['The same radius inside and out pinches the corners.', 'Inner radius = outer − padding, so the gap stays even all round.'],
    demo: Concentric,
  },
  {
    title: 'Easing',
    options: ['Linear', 'Spring'],
    captions: ['Linear motion starts and stops like a machine.', 'A spring overshoots a hair and settles. It feels physical.'],
    demo: Easing,
  },
  {
    title: 'State changes',
    options: ['Jump', 'Morph'],
    captions: ['Each state swaps in and the button jumps in size.', 'The width eases between states and the label crossfades.'],
    demo: ButtonMorph,
  },
  {
    title: 'Hit targets',
    options: ['Visual', '44 × 44'],
    captions: ['A 14px icon with a 14px target is easy to miss.', 'Same 14px icon, a 44 × 44 target around it: no more misses.'],
    demo: HitArea,
  },
  {
    title: 'Layout shift',
    options: ['Shift', 'Reserved'],
    captions: ['The image arrives and everything below it jumps.', 'A skeleton holds the exact space; the image fades in, nothing moves.'],
    demo: LayoutShift,
  },
  {
    title: 'Stagger',
    options: ['Together', 'Staggered'],
    captions: ['Everything lands at once and the eye has nowhere to start.', 'An 80ms stagger leads the eye down the list.'],
    demo: Stagger,
  },
  {
    title: 'Text wrapping',
    options: ['Default', 'Balanced'],
    captions: ['One word left alone on the last line.', 'Balanced lines: the headline reads as one shape.'],
    demo: Balance,
  },
].map((c, i) => {
  const Slide = () => <Card n={i + 1} {...c} />
  Slide.displayName = `DetailCard${i + 1}`
  return Slide
})
