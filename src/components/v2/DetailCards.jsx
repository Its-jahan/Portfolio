import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import headshot from '../../assets/headshot.webp'

/* The details rail: each card is one small craft decision, shown as a live before / after.
   While a card is on screen it plays its own little loop and flips from "before" to "after"
   on its own; picking a side stops the flipping and leaves the choice to the visitor.
   Colours come from the .dc theme variables (dark for v2, light for the classic site). */

export const CARD_W = 524
export const CARD_H = 336
const PERIOD = 3400
const SPRING = 'cubic-bezier(.34,1.56,.64,1)'
const OUT = 'cubic-bezier(.16,1,.3,1)'
const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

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

/* a timer loop over a list of phase durations, only while `live`; otherwise it rests on `rest` */
function usePhases(live, durations, rest) {
  const [p, setP] = useState(rest)
  useEffect(() => {
    if (!live) {
      setP(rest)
      return
    }
    const id = setTimeout(() => setP((v) => (v + 1) % durations.length), durations[p % durations.length])
    return () => clearTimeout(id)
  }, [live, p, durations, rest])
  return p % durations.length
}

/* a number that eases to its target */
function useTween(target, ms = 700) {
  const [v, setV] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    const a = from.current
    const t0 = performance.now()
    let raf = 0
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms)
      const e = 1 - Math.pow(1 - k, 3)
      const x = a + (target - a) * e
      from.current = x
      setV(x)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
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
    <div role="radiogroup" className="dc-soft relative flex rounded-full p-1" style={{ boxShadow: 'inset 0 0 0 1px var(--dc-line)' }}>
      <span
        aria-hidden="true"
        className="absolute bottom-1 top-1 rounded-full"
        style={{
          left: thumb ? thumb.x : 4,
          width: thumb ? thumb.w : 0,
          background: 'var(--dc-acc)',
          boxShadow: '0 8px 20px -8px var(--dc-glow)',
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
          className="relative z-[1] whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-300"
          style={{ color: value === i ? 'var(--dc-acc-ink)' : 'var(--dc-fg)' }}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

function Card({ n, title, options, captions, demo: Demo, theme }) {
  const ref = useRef(null)
  const seen = useInView(ref)
  const [state, setState] = useState(0)
  const [manual, setManual] = useState(false)
  const calm = still()
  const auto = seen && !manual && !calm
  useEffect(() => {
    if (!auto) return
    const id = setTimeout(() => setState((v) => (v + 1) % options.length), PERIOD)
    return () => clearTimeout(id)
  }, [auto, state, options.length])

  return (
    // a card out of view holds its animations (the rail scrolls sideways, so most cards are off screen)
    <div
      ref={ref}
      data-theme={theme}
      data-off={seen ? undefined : ''}
      className="dc dc-card flex shrink-0 flex-col overflow-hidden"
      style={{ width: CARD_W, height: CARD_H }}
    >
      <div className="relative flex-1 overflow-hidden">
        <div className="absolute inset-x-5 top-4 z-[2] flex items-center justify-between">
          <p className="flex items-baseline gap-2.5">
            {n > 0 && <span className="dc-subtle font-mono text-[11px]">{String(n).padStart(2, '0')}</span>}
            <span className="dc-fg text-[13.5px] font-medium tracking-[-0.01em]">{title}</span>
          </p>
          <span
            className="dc-subtle flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] transition-opacity duration-500"
            style={{ opacity: auto ? 1 : 0 }}
            aria-hidden="true"
          >
            <span className="dc-live size-1.5 rounded-full" style={{ background: 'var(--dc-ink)' }} />
            Auto
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-11 top-11 flex items-center justify-center">
          <Demo s={state} live={seen && !calm} theme={theme} />
        </div>

        <p key={state} className="dc-cap dc-muted absolute inset-x-6 bottom-4 text-center text-[12.5px] leading-[18px]">
          {captions[state]}
        </p>
      </div>

      <div className="dc-foot relative flex h-[64px] shrink-0 items-center justify-center px-5">
        {auto && (
          <span
            key={state}
            aria-hidden="true"
            className="dc-progress absolute left-0 top-[-1px] h-px w-full origin-left"
            style={{ animationDuration: `${PERIOD}ms`, background: 'var(--dc-ink)', opacity: 0.7 }}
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
    <span className={`dc-chip whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[11px] ${className}`} style={style}>
      {children}
    </span>
  )
}

const dashH = 'repeating-linear-gradient(90deg,var(--dc-dash) 0 4px,transparent 4px 8px)'
const dashV = 'repeating-linear-gradient(180deg,var(--dc-dash) 0 4px,transparent 4px 8px)'

function Cursor({ x, y, down, className = '' }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="22"
      viewBox="0 0 20 22"
      className={`absolute z-[3] drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)] ${className}`}
      style={{
        left: x,
        top: y,
        transform: down ? 'scale(0.86)' : 'none',
        transformOrigin: '0 0',
        transition: `left 900ms ${OUT}, top 900ms ${OUT}, transform 160ms`,
      }}
    >
      <path d="M1.5 1.5v16l4.2-4 2.8 6.4 3-1.3-2.8-6.3h6z" fill="#fff" stroke="#0b0b0e" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}

function Check({ size = 16, w = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* start = 0 leaves the cards unnumbered */
/* ── 1 · Optical alignment ─────────────────────────────────────────── */
function Optical({ s }) {
  const on = s === 1
  const k = 52 / 40
  return (
    <div className="relative flex h-full w-[320px] flex-col items-center justify-center gap-4">
      <span aria-hidden="true" className="absolute inset-x-0 top-[calc(50%-18px)] h-px" style={{ background: dashH }} />
      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px" style={{ background: dashV }} />
      <div className="dc-acc relative grid size-[118px] place-items-center rounded-full" style={{ boxShadow: '0 20px 44px -18px var(--dc-glow)' }}>
        <span aria-hidden="true" className="absolute inset-y-4 left-1/2 z-[2] w-px bg-[#8a8a96]" />
        <div className="relative" style={{ transform: `translateX(${on ? 4 : 0}px)`, transition: `transform 900ms ${SPRING}` }}>
          <svg width="52" height="52" viewBox="0 0 40 40" aria-hidden="true">
            <path d="M10.5 8.5 29.5 20 10.5 31.5Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <span
            aria-hidden="true"
            className="absolute rounded-[2px]"
            style={{ left: 9 * k, top: 7 * k, width: 22 * k, height: 26 * k, outline: '1px dashed currentColor', opacity: 0.35 }}
          />
          <span
            aria-hidden="true"
            className="absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: 16.83 * k, top: 26, background: 'var(--dc-acc)', boxShadow: '0 0 0 1.5px currentColor' }}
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
        <div className="dc-tile h-[132px] w-[250px]" style={{ borderRadius: R, padding: P }}>
          <div className="relative h-full w-full" style={{ borderRadius: r, background: 'var(--dc-inner)', transition: `border-radius 900ms ${SPRING}` }}>
            <span className="absolute left-3 top-2.5 font-mono text-[11px] font-medium" style={{ color: 'var(--dc-acc-ink)', opacity: 0.65 }}>
              r {r}
            </span>
          </div>
        </div>
        <Chip className="absolute -left-2 -top-3 !px-2 !py-0.5 !text-[10.5px]">R {R}</Chip>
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
  const line = (d, shown) => (
    <path
      d={d}
      pathLength="1"
      fill="none"
      stroke="var(--dc-ink)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="1"
      style={{ strokeDashoffset: shown ? 0 : 1, opacity: shown ? 1 : 0.2, transition: `stroke-dashoffset 800ms ${OUT}, opacity 400ms` }}
    />
  )
  return (
    <div className="flex items-center gap-9">
      <button
        type="button"
        aria-label="Flip the switch"
        aria-pressed={on}
        onClick={() => setOn((v) => !v)}
        className="relative h-[56px] w-[100px] shrink-0 rounded-full transition-colors duration-300"
        style={{ background: on ? 'var(--dc-acc)' : 'var(--dc-soft2)' }}
      >
        <span
          className="absolute left-[6px] top-[6px] size-[44px] rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
          style={{
            background: on ? 'var(--dc-acc-ink)' : 'var(--dc-knob)',
            transform: `translateX(${on ? 44 : 0}px)`,
            transition: `${spring ? `transform 700ms ${SPRING}` : 'transform 300ms linear'}, background-color 300ms`,
          }}
        />
      </button>
      <div className="flex flex-col items-center gap-2">
        <svg width="150" height="96" viewBox="0 0 150 96" aria-hidden="true" className="overflow-visible">
          <path d="M8 88H142M8 88V6" stroke="var(--dc-soft2)" />
          <path d="M8 18H142" stroke="var(--dc-soft2)" strokeDasharray="3 4" />
          {line('M8 88 L142 18', !spring)}
          {line('M8 88 C 40 -6, 62 6, 82 14 S 118 20, 142 18', spring)}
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
  const m0 = useRef(null)
  const m2 = useRef(null)
  const [ws, setWs] = useState([160, 48, 120])
  useLayoutEffect(() => {
    const measure = () => setWs([m0.current?.offsetWidth || 160, 48, m2.current?.offsetWidth || 120])
    measure()
    document.fonts?.ready.then(measure)
  }, [])
  const morph = s === 1
  const saved = (draw) => (
    <span className="flex items-center gap-2">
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
          style={{ strokeDashoffset: draw ? 0 : 1, transition: morph ? `stroke-dashoffset 500ms ${OUT} 120ms` : 'none' }}
        />
      </svg>
      Saved
    </span>
  )
  const parts = [
    <span key="a">Save changes</span>,
    <span
      key="b"
      className="dc-spin block size-[18px] rounded-full border-2"
      style={{ borderColor: 'color-mix(in srgb, currentColor 18%, transparent)', borderTopColor: 'currentColor' }}
    />,
    saved(p === 2 || !morph),
  ]
  return (
    <div className="flex flex-col items-center gap-5">
      <button
        type="button"
        onClick={() => setStep((p + 1) % 3)}
        aria-label="Step through the button states"
        className="dc-acc relative h-[48px] overflow-hidden rounded-full text-[15px] font-semibold"
        style={{ width: ws[p], boxShadow: '0 10px 28px -12px var(--dc-glow)', transition: morph ? `width 560ms ${OUT}` : 'none' }}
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
      <span aria-hidden="true" className="pointer-events-none invisible absolute flex">
        <span ref={m0} className="flex whitespace-nowrap px-7 text-[15px] font-semibold">
          Save changes
        </span>
        <span ref={m2} className="flex whitespace-nowrap px-7 text-[15px] font-semibold">
          {saved(true)}
        </span>
      </span>
      <div className="flex items-center gap-3 font-mono text-[11px]">
        {['Idle', 'Loading', 'Saved'].map((t, i) => (
          <span key={t} className="flex items-center gap-1.5 transition-colors duration-300" style={{ color: p === i ? 'var(--dc-ink)' : 'var(--dc-subtle)' }}>
            <span className="size-1.5 rounded-full transition-colors duration-300" style={{ background: p === i ? 'var(--dc-ink)' : 'var(--dc-soft2)' }} />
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
        className="dc-tile absolute left-[20px] top-[34px] flex h-[56px] w-[260px] items-center gap-3 rounded-[16px] px-4"
        style={{
          opacity: gone ? 0 : 1,
          transform: gone ? 'translateX(28px) scale(0.97)' : 'none',
          transition: `opacity 420ms ${OUT}, transform 520ms ${OUT}`,
        }}
      >
        <span className="dc-acc grid size-6 place-items-center rounded-full">
          <Check size={12} w={2.2} />
        </span>
        <span className="dc-ink text-[14px] font-medium">Changes saved</span>
        <span className="dc-muted relative ml-auto grid size-[14px] place-items-center">
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1.5 1.5l7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span
            aria-hidden="true"
            className="absolute -inset-[15px] rounded-[12px] border border-dashed"
            style={{
              borderColor: 'var(--dc-dash)',
              background: 'var(--dc-soft)',
              opacity: big ? 1 : 0,
              transform: big ? 'scale(1)' : 'scale(0.4)',
              transition: `opacity 400ms ${OUT}, transform 600ms ${SPRING}`,
            }}
          />
          <span aria-hidden="true" className="absolute inset-0 rounded-[3px]" style={{ outline: '1px dashed var(--dc-dash)', opacity: big ? 0 : 1, transition: 'opacity 300ms' }} />
        </span>
      </div>
      <Chip className="absolute left-[20px] top-[112px]">{big ? 'target 44 × 44' : 'target 14 × 14'}</Chip>
      {ph >= 2 && live && (
        <span
          key={`${ph}-${s}`}
          aria-hidden="true"
          className="dc-ripple absolute size-8 rounded-full border"
          style={{ left: at.x - 16, top: at.y - 16, borderColor: 'var(--dc-ink)' }}
        />
      )}
      {!big && ph === 3 && live && (
        <span className="dc-cap dc-muted absolute font-mono text-[11px]" style={{ left: at.x - 58, top: at.y + 22 }}>
          missed
        </span>
      )}
      <Cursor x={at.x} y={at.y} down={ph === 2} />
    </div>
  )
}

/* ── 6 · Layout shift ──────────────────────────────────────────────── */
const SHIFT_PHASES = [1100, 2000]
function LayoutShift({ s, live }) {
  const loaded = usePhases(live, SHIFT_PHASES, 1) === 1
  const reserve = s === 1
  const bar = 'dc-bar h-[7px] rounded-full'
  return (
    <div className="flex h-full w-[300px] items-start justify-center pt-1">
      <div className="dc-tile relative w-[250px] rounded-[16px] p-3">
        <div className="flex items-center gap-2.5">
          <span className="dc-bar size-[22px] rounded-full" />
          <span className={`${bar} w-[96px]`} />
        </div>
        <div className="relative overflow-hidden rounded-[10px]" style={{ height: reserve || loaded ? 64 : 0, marginTop: reserve || loaded ? 8 : 0 }}>
          {reserve && <div className="dc-shimmer dc-soft absolute inset-0" style={{ opacity: loaded ? 0 : 1, transition: 'opacity 400ms' }} />}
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
          <span key={String(loaded)} className="dc-jump dc-fg absolute -right-[64px] top-[64px] font-mono text-[11px]">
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
          className="dc-tile flex items-center gap-3 rounded-[12px] px-3 py-2.5"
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
          <span className="dc-bar size-[18px] shrink-0 rounded-full" />
          <span className="dc-bar h-[7px] rounded-full" style={{ width: [120, 150, 104, 136][i] }} />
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
      className="dc-ink absolute inset-0 font-display text-[25px] font-medium leading-[1.18] tracking-[-0.03em]"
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

/* ── 9 · Contrast ──────────────────────────────────────────────────── */
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const CONTRAST = {
  dark: { bg: '#18181d', low: '#55555e', high: '#a9a9b2' },
  light: { bg: '#f4f4f6', low: '#b4b4ba', high: '#45454c' },
}
function Contrast({ s, theme }) {
  const c = CONTRAST[theme] || CONTRAST.dark
  const fg = s ? c.high : c.low
  const r = ratio(fg, c.bg)
  const shown = useTween(r, 800)
  const badge = (label, pass) => (
    <span
      className="flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] transition-all duration-500"
      style={{
        background: pass ? 'var(--dc-acc)' : 'var(--dc-soft)',
        color: pass ? 'var(--dc-acc-ink)' : 'var(--dc-muted)',
        boxShadow: pass ? 'none' : 'inset 0 0 0 1px var(--dc-line)',
      }}
    >
      {pass ? '✓' : '✕'} {label}
    </span>
  )
  return (
    <div className="flex items-center gap-7">
      <div className="w-[220px] rounded-[14px] p-4" style={{ background: c.bg, boxShadow: 'inset 0 0 0 1px var(--dc-tile-line)' }}>
        <p className="dc-ink text-[15px] font-semibold">Billing</p>
        <p className="mt-1.5 text-[13px] leading-[19px]" style={{ color: fg, transition: 'color 700ms' }}>
          Your next invoice is due on the 1st. Update your card before then.
        </p>
      </div>
      <div className="flex flex-col items-start gap-2.5">
        <span className="dc-ink font-display text-[36px] font-medium tabular-nums tracking-[-0.03em]">
          {shown.toFixed(1)}
          <span className="dc-muted text-[18px]"> : 1</span>
        </span>
        <div className="flex gap-1.5">
          {badge('AA', r >= 4.5)}
          {badge('AAA', r >= 7)}
        </div>
      </div>
    </div>
  )
}

/* ── 10 · Focus states ─────────────────────────────────────────────── */
const FOCUS_PHASES = [900, 900, 900]
function Focus({ s, live }) {
  const i = usePhases(live, FOCUS_PHASES, 2)
  const show = s === 1
  const refs = useRef([])
  const [ring, setRing] = useState({ x: 0, w: 0 })
  useLayoutEffect(() => {
    const measure = () => {
      const b = refs.current[i]
      if (b) setRing({ x: b.offsetLeft, w: b.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
  }, [i])
  const labels = ['Cancel', 'Save draft', 'Publish']
  return (
    <div className="flex flex-col items-center gap-6" aria-hidden="true">
      <div className="relative flex gap-2.5">
        {labels.map((t, k) => (
          <span
            key={t}
            ref={(el) => (refs.current[k] = el)}
            className={`rounded-full px-4 py-2.5 text-[14px] font-medium ${k === 2 ? 'dc-acc' : 'dc-tile dc-fg'}`}
          >
            {t}
          </span>
        ))}
        <span
          className="absolute -bottom-[5px] -top-[5px] rounded-full"
          style={{
            left: ring.x - 5,
            width: ring.w + 10,
            boxShadow: '0 0 0 2px var(--dc-ink)',
            opacity: show ? 1 : 0,
            transition: `left 520ms ${SPRING}, width 520ms ${SPRING}, opacity 300ms`,
          }}
        />
      </div>
      <div className="dc-muted flex items-center gap-2.5 font-mono text-[11px]">
        <span key={i} className="dc-press dc-chip rounded-[6px] px-2 py-1">
          Tab ⇥
        </span>
        {show ? `focus on “${labels[i]}”` : 'focus on … ?'}
      </div>
    </div>
  )
}

/* ── 11 · Press feedback ───────────────────────────────────────────── */
const PRESS_PHASES = [800, 160, 1000]
function Press({ s, live }) {
  const ph = usePhases(live, PRESS_PHASES, 2)
  const [n, setN] = useState(2)
  useEffect(() => {
    if (ph === 1) setN((v) => (v >= 9 ? 2 : v + 1))
  }, [ph])
  const tactile = s === 1
  const down = ph === 1
  return (
    <div className="relative flex h-[150px] w-[300px] items-center justify-center">
      <span
        className="dc-acc relative inline-flex h-[54px] items-center gap-2.5 rounded-full px-7 text-[15px] font-semibold"
        style={{
          transform: tactile && down ? 'scale(0.95)' : 'none',
          boxShadow: tactile ? (down ? '0 2px 8px -3px var(--dc-glow)' : '0 16px 32px -14px var(--dc-glow)') : 'none',
          transition: tactile ? (down ? 'transform 90ms ease-out, box-shadow 90ms' : `transform 520ms ${SPRING}, box-shadow 420ms`) : 'none',
        }}
      >
        <svg width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M2 2.5h1.6l1.6 8h7.3l1.5-5.5H4.4M6.5 13.5h.01M11.5 13.5h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Add to cart
        <span
          key={n}
          className={`absolute -right-2 -top-2 grid size-6 place-items-center rounded-full text-[11px] font-bold ${tactile ? 'dc-pop' : ''}`}
          style={{ background: 'var(--dc-ink)', color: 'var(--dc-bg)', boxShadow: '0 0 0 2px var(--dc-bg)' }}
        >
          {n}
        </span>
      </span>
      <Cursor x={ph === 0 ? 230 : 168} y={ph === 0 ? 118 : 84} down={down} />
    </div>
  )
}

/* ── 12 · Truncation ───────────────────────────────────────────────── */
const FILE_A = 'Quarterly-report-final-approved'
const FILE_B = '-v3.pdf'
const TRUNC_PHASES = [1300, 1500]
function Truncate({ s, live }) {
  const mid = s === 1
  const ph = usePhases(live, TRUNC_PHASES, 1)
  const tip = mid && ph === 1
  return (
    <div className="relative pt-9">
      <div
        className="dc-acc absolute left-1/2 top-0 z-[2] -translate-x-1/2 whitespace-nowrap rounded-[8px] px-2.5 py-1.5 text-[12px] font-medium"
        style={{
          opacity: tip ? 1 : 0,
          transform: `translateX(-50%) translateY(${tip ? 0 : 4}px)`,
          transition: `opacity 260ms ${OUT}, transform 360ms ${OUT}`,
        }}
      >
        {FILE_A + FILE_B}
      </div>
      <div className="dc-tile flex w-[280px] items-center gap-3 rounded-[12px] px-3 py-2.5">
        <span className="dc-soft dc-fg grid size-9 shrink-0 place-items-center rounded-[9px] font-mono text-[9.5px]">PDF</span>
        <span className="min-w-0 flex-1">
          <span className="relative block h-[20px]">
            <span
              className="dc-ink absolute inset-0 overflow-hidden whitespace-nowrap text-[14px] font-medium leading-[20px]"
              style={{ textOverflow: 'clip', opacity: mid ? 0 : 1, transition: 'opacity 300ms' }}
            >
              {FILE_A + FILE_B}
            </span>
            <span className="dc-ink absolute inset-0 flex text-[14px] font-medium leading-[20px]" style={{ opacity: mid ? 1 : 0, transition: 'opacity 300ms' }}>
              <span className="min-w-0 truncate">{FILE_A}</span>
              <span className="shrink-0">{FILE_B}</span>
            </span>
          </span>
          <span className="dc-muted block text-[12px]">2.4 MB</span>
        </span>
      </div>
      <Chip className="mx-auto mt-3 block w-max">{mid ? 'middle ellipsis · extension kept' : 'clipped mid-letter'}</Chip>
    </div>
  )
}

/* ── 13 · Error messages ───────────────────────────────────────────── */
const PW_PHASES = [600, 240, 240, 240, 240, 240, 240, 240, 240, 1700]
function ErrorMsg({ s, live }) {
  const n = usePhases(live, PW_PHASES, 5)
  const ok = n >= 8
  const helpful = s === 1
  const bad = !helpful && n > 0 && !ok
  return (
    <div className="w-[280px]">
      <p className="dc-fg mb-1.5 text-[12.5px] font-medium">Password</p>
      <div
        className="dc-tile dc-ink flex h-[42px] items-center rounded-[10px] px-3 font-mono text-[15px] tracking-[0.1em]"
        style={{ boxShadow: `inset 0 0 0 1px ${bad ? 'var(--dc-err)' : 'var(--dc-tile-line)'}`, transition: 'box-shadow 300ms' }}
      >
        {'•'.repeat(n)}
        <span className="dc-caret ml-0.5 h-[18px] w-px" style={{ background: 'var(--dc-ink)' }} />
      </div>
      <div className="relative mt-2.5 h-[40px]">
        <p className="absolute inset-x-0 top-0 text-[12.5px]" style={{ color: 'var(--dc-err)', opacity: bad ? 1 : 0, transition: 'opacity 200ms' }}>
          Invalid password.
        </p>
        <div className="absolute inset-x-0 top-0" style={{ opacity: helpful ? 1 : 0, transition: 'opacity 300ms' }}>
          <div className="flex gap-1">
            {Array.from({ length: 8 }, (_, i) => (
              <span
                key={i}
                className="h-1 flex-1 rounded-full"
                style={{ background: i < n ? 'var(--dc-ink)' : 'var(--dc-soft2)', transition: `background-color 300ms ${OUT}` }}
              />
            ))}
          </div>
          <p className="mt-2 text-[12.5px] transition-colors duration-300" style={{ color: ok ? 'var(--dc-ink)' : 'var(--dc-muted)' }}>
            {ok ? '✓ 8+ characters, good to go' : `At least 8 characters · ${8 - n} to go`}
          </p>
        </div>
      </div>
    </div>
  )
}

/* ── 14 · Optimistic UI ────────────────────────────────────────────── */
const LIKE_PHASES = [700, 950, 1500]
function Optimistic({ s, live }) {
  const ph = usePhases(live, LIKE_PHASES, 2)
  const fast = s === 1
  const pending = ph === 1 && !fast
  const liked = ph === 2 || (ph === 1 && fast)
  return (
    <div className="relative flex h-[150px] w-[300px] flex-col items-center justify-center gap-4">
      <span
        className="dc-tile relative inline-flex h-[52px] items-center gap-2.5 rounded-full pl-4 pr-5 text-[16px] font-semibold"
        style={{ color: 'var(--dc-ink)' }}
      >
        <span className="relative grid size-6 place-items-center">
          {pending ? (
            <span className="dc-spin block size-[18px] rounded-full border-2" style={{ borderColor: 'var(--dc-soft2)', borderTopColor: 'var(--dc-ink)' }} />
          ) : (
            <svg key={String(liked)} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className={liked && fast ? 'dc-pop' : ''}>
              <path
                d="M12 20.5s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.9c0 5.6-7.5 10-7.5 10Z"
                fill={liked ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {liked && fast && ph === 1 && (
            <span aria-hidden="true" className="absolute inset-0">
              {Array.from({ length: 6 }, (_, k) => (
                <span key={k} className="dc-burst absolute left-1/2 top-1/2 size-1 rounded-full" style={{ background: 'var(--dc-ink)', '--a': `${k * 60}deg` }} />
              ))}
            </span>
          )}
        </span>
        <span className="tabular-nums">{liked ? 129 : 128}</span>
      </span>
      <Chip>{fast ? 'updates now · syncs in the background' : 'waits ~1s for the server'}</Chip>
      <Cursor x={ph === 0 ? 214 : 132} y={ph === 0 ? 104 : 60} down={ph === 1 && live} />
    </div>
  )
}

/* ── 15 · Edge fades ───────────────────────────────────────────────── */
const TAGS = ['Research', 'Wireframes', 'Prototyping', 'Design systems', 'Motion', 'Accessibility', 'Handoff', 'Testing']
function EdgeFade({ s, live }) {
  const fade = s === 1
  const edge = (side) => (
    <span
      aria-hidden="true"
      className={`absolute inset-y-0 z-[1] w-16 ${side === 'l' ? 'left-0' : 'right-0'}`}
      style={{
        background: `linear-gradient(${side === 'l' ? 90 : 270}deg, var(--dc-bg), transparent)`,
        opacity: fade ? 1 : 0,
        transition: 'opacity 500ms',
      }}
    />
  )
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-[320px] overflow-hidden py-1" style={{ outline: fade ? '1px dashed transparent' : '1px dashed var(--dc-dash)', transition: 'outline-color 400ms' }}>
        {edge('l')}
        {edge('r')}
        <div className="dc-marquee flex w-max gap-2" style={{ animationPlayState: live ? 'running' : 'paused' }}>
          {[...TAGS, ...TAGS].map((t, i) => (
            <span key={i} className="dc-chip rounded-full px-3 py-1.5 text-[13px]">
              {t}
            </span>
          ))}
        </div>
      </div>
      <Chip>{fade ? 'soft edges say “there’s more”' : 'hard cut at the container'}</Chip>
    </div>
  )
}

/* ── 16 · Image cropping ───────────────────────────────────────────── */
function Crop({ s }) {
  const cover = s === 1
  const pic = (cls, pos) => (
    <div className={`relative overflow-hidden ${cls}`} style={{ boxShadow: 'inset 0 0 0 1px var(--dc-tile-line)' }}>
      <img src={headshot} alt="" className="absolute inset-0 h-full w-full" style={{ objectFit: 'fill', opacity: cover ? 0 : 1, transition: 'opacity 500ms' }} />
      <img
        src={headshot}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: pos, opacity: cover ? 1 : 0, transform: cover ? 'none' : 'scale(1.04)', transition: `opacity 500ms, transform 700ms ${OUT}` }}
      />
    </div>
  )
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-end gap-4">
        {pic('h-[118px] w-[78px] rounded-[14px]', '50% 30%')}
        {pic('h-[86px] w-[190px] rounded-[14px]', '50% 28%')}
      </div>
      <Chip>{cover ? 'object-fit: cover · face kept in frame' : 'object-fit: fill · stretched'}</Chip>
    </div>
  )
}

/* ── 17 · Empty states ─────────────────────────────────────────────── */
function Empty({ s }) {
  const guided = s === 1
  return (
    <div className="dc-tile relative h-[176px] w-[290px] overflow-hidden rounded-[14px] p-3.5">
      <div className="flex items-center justify-between">
        <span className="dc-ink text-[14px] font-semibold">Projects</span>
        <Chip className="!px-2 !py-0.5">0</Chip>
      </div>
      <p className="dc-subtle absolute inset-0 grid place-items-center text-[13px]" style={{ opacity: guided ? 0 : 1, transition: 'opacity 300ms' }}>
        No data
      </p>
      <div className="absolute inset-x-0 bottom-3.5 top-11 flex flex-col items-center" style={{ opacity: guided ? 1 : 0, transition: `opacity 400ms ${OUT}` }}>
        <div className="relative h-[42px] w-[64px]">
          {[-10, 0, 10].map((r, i) => (
            <span
              key={r}
              className="absolute left-1/2 top-1 h-[34px] w-[48px] rounded-[7px]"
              style={{
                marginLeft: -24,
                background: i === 1 ? 'var(--dc-acc)' : 'var(--dc-soft2)',
                transform: guided ? `rotate(${r}deg) translateX(${r * 1.4}px)` : 'none',
                transition: `transform 700ms ${SPRING} ${i * 60}ms`,
                zIndex: i === 1 ? 2 : 1,
              }}
            />
          ))}
        </div>
        <p className="dc-ink mt-2 text-[13.5px] font-semibold">No projects yet</p>
        <p className="dc-muted text-[12px]">Start from a template or a blank canvas.</p>
        <span className="dc-acc mt-2.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold">+ New project</span>
      </div>
    </div>
  )
}

/* ── 18 · Quotes and dashes ────────────────────────────────────────── */
function Quotes({ s }) {
  const typeset = s === 1
  const copy = (text, on, hang) => (
    <p
      className="dc-ink absolute inset-0 font-display text-[23px] font-medium leading-[1.22] tracking-[-0.02em]"
      style={{ textIndent: hang ? '-0.42em' : 0, opacity: on ? 1 : 0, filter: on ? 'none' : 'blur(5px)', transition: `opacity 500ms ${OUT}, filter 500ms ${OUT}` }}
      aria-hidden={!on}
    >
      {text}
    </p>
  )
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-[86px] w-[300px]">
        <span aria-hidden="true" className="absolute -inset-y-2 -left-px w-px" style={{ background: dashV }} />
        {copy('"It\'s the details -- the "invisible" ones -- that people feel."', !typeset, false)}
        {copy('“It’s the details — the ‘invisible’ ones — that people feel.”', typeset, true)}
      </div>
      <Chip>{typeset ? '“curly” quotes · em dashes · hung punctuation' : '"straight" quotes · double hyphens'}</Chip>
    </div>
  )
}

/* ── 19 · Reduced motion ───────────────────────────────────────────── */
const SHEET_PHASES = [900, 1800]
function Reduced({ s, live }) {
  const open = usePhases(live, SHEET_PHASES, 1) === 1
  const calm = s === 1
  return (
    <div className="flex flex-col items-center gap-3.5">
      <div className="dc-tile relative h-[124px] w-[250px] overflow-hidden rounded-[16px]">
        <div className="flex flex-col gap-1.5 p-3">
          <span className="dc-bar h-[7px] w-[60%] rounded-full" />
          <span className="dc-bar h-[7px] w-[80%] rounded-full" />
        </div>
        <div className="absolute inset-0 bg-black/40" style={{ opacity: open ? 1 : 0, transition: 'opacity 300ms' }} />
        <div
          className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[12px] p-3"
          style={{
            background: 'var(--dc-bg)',
            boxShadow: '0 0 0 1px var(--dc-tile-line), 0 14px 30px -14px rgba(0,0,0,0.6)',
            opacity: open ? 1 : 0,
            transform: calm || open ? 'none' : 'translateY(46px) scale(0.92)',
            transition: calm ? 'opacity 220ms linear' : `opacity 360ms ${OUT}, transform 700ms ${SPRING}`,
          }}
        >
          <span className="dc-acc size-7 shrink-0 rounded-full" />
          <span className="flex flex-1 flex-col gap-1.5">
            <span className="dc-bar h-[7px] w-[70%] rounded-full" />
            <span className="dc-bar h-[7px] w-[45%] rounded-full" />
          </span>
        </div>
      </div>
      <Chip>{calm ? 'prefers-reduced-motion: reduce → a crossfade' : 'motion: slide, scale and settle'}</Chip>
    </div>
  )
}

/* ── 20 · Undo over confirm ────────────────────────────────────────── */
const CONFIRM_PHASES = [900, 1500, 1200]
const UNDO_PHASES = [900, 2700]
function Undo({ s, live }) {
  const undo = s === 1
  const ph = usePhases(live, undo ? UNDO_PHASES : CONFIRM_PHASES, undo ? 1 : 2)
  const gone = undo ? ph === 1 : ph === 2
  const dialog = !undo && ph === 1
  const rows = [70, 110, 90]
  return (
    <div className="relative h-[168px] w-[290px]">
      <div className="flex flex-col">
        {rows.map((w, i) => (
          <div
            key={i}
            className="dc-tile flex items-center gap-3 overflow-hidden rounded-[11px] px-3"
            style={{
              height: i === 1 && gone ? 0 : 40,
              marginBottom: i === 1 && gone ? 0 : 6,
              opacity: i === 1 && gone ? 0 : 1,
              transition: `height 420ms ${OUT}, margin 420ms ${OUT}, opacity 260ms`,
            }}
          >
            <span className="dc-bar size-5 shrink-0 rounded-full" />
            <span className="dc-bar h-[7px] rounded-full" style={{ width: w }} />
            {i === 1 && (
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="dc-muted ml-auto">
                <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        ))}
      </div>
      {/* the confirm dialog */}
      <div className="absolute inset-0 grid place-items-center rounded-[12px] bg-black/45" style={{ opacity: dialog ? 1 : 0, transition: 'opacity 260ms', pointerEvents: 'none' }}>
        <div
          className="w-[210px] rounded-[14px] p-3.5"
          style={{
            background: 'var(--dc-bg)',
            boxShadow: '0 0 0 1px var(--dc-tile-line), 0 18px 40px -16px rgba(0,0,0,0.7)',
            transform: dialog ? 'none' : 'scale(0.94)',
            transition: `transform 420ms ${SPRING}`,
          }}
        >
          <p className="dc-ink text-[13.5px] font-semibold">Delete this email?</p>
          <p className="dc-muted mt-0.5 text-[12px]">You can’t undo this.</p>
          <div className="mt-3 flex justify-end gap-1.5 text-[12px] font-medium">
            <span className="dc-chip rounded-full px-2.5 py-1">Cancel</span>
            <span className="dc-acc rounded-full px-2.5 py-1">Delete</span>
          </div>
        </div>
      </div>
      {/* the undo toast */}
      <div
        className="dc-acc absolute inset-x-6 bottom-0 flex items-center justify-between overflow-hidden rounded-[12px] px-3.5 py-2.5 text-[13px] font-medium"
        style={{
          opacity: undo && gone ? 1 : 0,
          transform: undo && gone ? 'none' : 'translateY(12px)',
          transition: `opacity 300ms ${OUT}, transform 480ms ${SPRING}`,
        }}
      >
        Email deleted
        <span className="font-semibold underline underline-offset-2">Undo</span>
        {undo && gone && live && <span key={ph} className="dc-countdown absolute bottom-0 left-0 h-[2px] w-full origin-left" style={{ background: 'currentColor', opacity: 0.5 }} />}
      </div>
    </div>
  )
}

const ALL = {
  optical: {
    title: 'Optical alignment',
    options: ['Geometric', 'Optical'],
    captions: ['Centred by its box, the triangle still looks off to the left.', 'Centred by its weight: 4px to the right, and it finally looks centred.'],
    demo: Optical,
  },
  concentric: {
    title: 'Concentric corners',
    options: ['Same radius', 'Concentric'],
    captions: ['The same radius inside and out pinches the corners.', 'Inner radius = outer − padding, so the gap stays even all round.'],
    demo: Concentric,
  },
  easing: {
    title: 'Easing',
    options: ['Linear', 'Spring'],
    captions: ['Linear motion starts and stops like a machine.', 'A spring overshoots a hair and settles. It feels physical.'],
    demo: Easing,
  },
  states: {
    title: 'State changes',
    options: ['Jump', 'Morph'],
    captions: ['Each state swaps in and the button jumps in size.', 'The width eases between states and the label crossfades.'],
    demo: ButtonMorph,
  },
  hit: {
    title: 'Hit targets',
    options: ['Visual', '44 × 44'],
    captions: ['A 14px icon with a 14px target is easy to miss.', 'Same 14px icon, a 44 × 44 target around it: no more misses.'],
    demo: HitArea,
  },
  shift: {
    title: 'Layout shift',
    options: ['Shift', 'Reserved'],
    captions: ['The image arrives and everything below it jumps.', 'A skeleton holds the exact space; the image fades in, nothing moves.'],
    demo: LayoutShift,
  },
  stagger: {
    title: 'Stagger',
    options: ['Together', 'Staggered'],
    captions: ['Everything lands at once and the eye has nowhere to start.', 'An 80ms stagger leads the eye down the list.'],
    demo: Stagger,
  },
  wrap: {
    title: 'Text wrapping',
    options: ['Default', 'Balanced'],
    captions: ['One word left alone on the last line.', 'Balanced lines: the headline reads as one shape.'],
    demo: Balance,
  },
  contrast: {
    title: 'Contrast',
    options: ['Subtle', 'Readable'],
    captions: ['Grey on grey looks refined, and fails the people who need it most.', 'Still quiet, but it clears WCAG for everyone.'],
    demo: Contrast,
  },
  focus: {
    title: 'Focus states',
    options: ['Hidden', 'Visible'],
    captions: ['Tabbing through with a keyboard, you can’t tell where you are.', 'A ring that glides to each control: keyboard users never get lost.'],
    demo: Focus,
  },
  press: {
    title: 'Press feedback',
    options: ['Static', 'Tactile'],
    captions: ['The click registers, but the button never says so.', 'It gives a little under the cursor and springs back.'],
    demo: Press,
  },
  truncate: {
    title: 'Truncation',
    options: ['Clipped', 'Middle'],
    captions: ['The name is cut mid-letter and the file type is lost.', 'Trimmed in the middle, the type stays; hover shows it all.'],
    demo: Truncate,
  },
  errors: {
    title: 'Error messages',
    options: ['Vague', 'Helpful'],
    captions: ['“Invalid” says something is wrong, not how to fix it.', 'The rule up front and live progress: the fix is obvious.'],
    demo: ErrorMsg,
  },
  optimistic: {
    title: 'Optimistic UI',
    options: ['Wait', 'Optimistic'],
    captions: ['Every tap waits for the server before anything changes.', 'The heart fills at once; the server catches up quietly.'],
    demo: Optimistic,
  },
  fade: {
    title: 'Scroll hints',
    options: ['Hard edge', 'Faded'],
    captions: ['A hard edge makes the row look finished.', 'Soft edges hint there’s more to scroll.'],
    demo: EdgeFade,
  },
  crop: {
    title: 'Image cropping',
    options: ['Stretched', 'Cover'],
    captions: ['Forced into a new shape, the photo stretches.', 'Cropped to fill, with the face kept in frame.'],
    demo: Crop,
  },
  empty: {
    title: 'Empty states',
    options: ['Blank', 'Guided'],
    captions: ['An empty list that just says “No data”.', 'An empty list that tells you what to do next.'],
    demo: Empty,
  },
  quotes: {
    title: 'Typography',
    options: ['Typed', 'Typeset'],
    captions: ['Straight quotes and double hyphens, as typed.', 'Curly quotes, real dashes, and the quote mark hung outside the edge.'],
    demo: Quotes,
  },
  motion: {
    title: 'Reduced motion',
    options: ['Full motion', 'Reduced'],
    captions: ['The default: the sheet slides up and settles.', 'For people who ask for less motion, the same sheet simply fades in.'],
    demo: Reduced,
  },
  undo: {
    title: 'Undo over confirm',
    options: ['Confirm', 'Undo'],
    captions: ['“Are you sure?” on every delete, until nobody reads it.', 'Delete at once, with a few seconds to undo.'],
    demo: Undo,
  },
}

export const DARK_ORDER = [
  'optical', 'concentric', 'easing', 'states', 'hit', 'shift', 'stagger', 'wrap', 'contrast', 'focus',
  'press', 'truncate', 'errors', 'optimistic', 'fade', 'crop', 'empty', 'quotes', 'motion', 'undo',
]

export function makeCards(order, theme, start = 1) {
  return order.map((key, i) => {
    const Slide = () => <Card n={start ? start + i : 0} theme={theme} {...ALL[key]} />
    Slide.displayName = `DetailCard_${key}`
    return Slide
  })
}

export const CARDS = makeCards(DARK_ORDER, 'dark')
