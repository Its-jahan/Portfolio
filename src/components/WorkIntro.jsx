import { useEffect, useRef, useState } from 'react'
import ocean from '../assets/carousel-ocean.jpg'
import { Reveal, EASE } from './motion'

/* Interactive carousel cards — each one is a tiny live design-tool demo
   (not a static image): a control in the footer changes something in the
   card body. Built from the Figma "all cards" frame (node 164-2974). */

export const CARD_W = 524
export const CARD_H = 336

/* ── shared bits ─────────────────────────────────────────────────────── */

function CheckMark({ className = '' }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" aria-hidden="true">
      <path d="M2.5 6.2 4.7 8.4 9.5 3.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
function XMark({ className = '' }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" aria-hidden="true">
      <path d="M3.4 3.4 8.6 8.6M8.6 3.4 3.4 8.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}
function Badge({ on }) {
  return (
    <span
      className={`grid size-[18px] shrink-0 place-items-center rounded-full ${
        on ? 'bg-white text-black shadow-[0_0_12px_-2px_rgba(255,255,255,0.5)]' : 'bg-white/15 text-white/80'
      }`}
    >
      {on ? <CheckMark className="size-2.5" /> : <XMark className="size-2.5" />}
    </span>
  )
}

/* a Border / Shadow style toggle group */
function Toggle({ options, value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      {options.map((opt) => {
        const active = opt === value
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`flex items-center gap-2 rounded-full py-[6px] pl-[6px] pr-[14px] text-[15px] font-medium tracking-[-0.2px] transition ${
              active
                ? 'bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]'
                : 'text-muted hover:text-fg2'
            }`}
          >
            <Badge on={active} />
            {opt}
          </button>
        )
      })}
    </div>
  )
}

function Checkbox({ label, checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-center gap-2.5">
      <span
        className={`grid size-[22px] place-items-center rounded-[6px] border transition ${
          checked ? 'border-white bg-white text-black' : 'border-white/25 bg-transparent'
        }`}
      >
        {checked && <CheckMark className="size-3" />}
      </span>
      <span className="text-[15px] font-medium tracking-[-0.2px] text-ink">{label}</span>
    </button>
  )
}

function FooterBtn({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[36px] items-center gap-2 rounded-full bg-white/[0.08] px-4 text-[14px] font-medium tracking-[-0.15px] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition hover:bg-white/[0.12] active:scale-95"
    >
      {children}
    </button>
  )
}

function MonoChip({ children, className = '' }) {
  return (
    <span
      className={`rounded-full bg-white/[0.06] px-[12px] py-[5px] font-mono text-[13px] text-muted shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)] ${className}`}
    >
      {children}
    </span>
  )
}

function Frame({ children, footer }) {
  return (
    <div
      className="v-light flex shrink-0 flex-col overflow-hidden rounded-[20px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.075),0_30px_60px_-30px_rgba(0,0,0,0.95)]"
      style={{ width: CARD_W, height: CARD_H }}
    >
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">{children}</div>
      {footer && (
        <div className="flex h-[64px] shrink-0 items-center justify-center border-t border-white/[0.06] bg-white/[0.02] px-5">
          {footer}
        </div>
      )}
    </div>
  )
}

/* ── 1. Details · Animate ────────────────────────────────────────────── */
function DetailsSlide() {
  const [on, setOn] = useState(true)
  return (
    <Frame footer={<FooterBtn onClick={() => setOn((v) => !v)}>Animate</FooterBtn>}>
      <div className="w-[300px] rounded-[14px] bg-[#16161b] p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_20px_40px_-18px_rgba(0,0,0,0.9)]">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[15px] font-semibold tracking-[-0.2px] text-ink">Details</span>
          <span className="grid size-6 place-items-center rounded-full bg-white/[0.07] text-muted">
            <XMark className="size-3" />
          </span>
        </div>
        <div className="rounded-[10px] border border-vio/40 bg-[rgba(255,255,255,0.054)] p-2.5">
          <span
            className="block h-2.5 rounded-full bg-vio2 transition-all duration-[600ms]"
            style={{ width: on ? '46%' : '30%', transitionTimingFunction: EASE }}
          />
          <span
            className="mt-2 block h-2.5 rounded-full bg-vio2 transition-all duration-[700ms]"
            style={{ width: on ? '92%' : '55%', transitionTimingFunction: EASE }}
          />
        </div>
        <span className="mt-3 block h-2.5 w-[80%] rounded-full bg-black/[0.07]" />
        <span className="mt-2 block h-2.5 w-[52%] rounded-full bg-black/[0.07]" />
        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <span className="block h-2.5 w-[40%] rounded-full bg-black/[0.07]" />
          <span className="mt-2 block h-2.5 w-[62%] rounded-full bg-black/[0.07]" />
          <span className="mt-2 block h-2.5 w-[75%] rounded-full bg-black/[0.07]" />
        </div>
      </div>
    </Frame>
  )
}

/* ── 2. Text reveal · Block / Sections / Individual ──────────────────── */
const HEAD = ['Build', 'software', 'that', 'never', 'breaks']
function TextRevealSlide() {
  const [mode, setMode] = useState('Individual')
  const [play, setPlay] = useState(0)
  useEffect(() => {
    setPlay((p) => p + 1)
  }, [mode])
  const stagger = mode === 'Block' ? 0 : mode === 'Sections' ? 140 : 70
  return (
    <Frame
      footer={<Toggle options={['Block', 'Sections', 'Individual']} value={mode} onChange={setMode} />}
    >
      <div className="flex h-full w-full flex-col justify-center px-6">
        <h3 className="font-display text-[30px] font-semibold leading-[34px] tracking-[-0.6px] text-ink">
          {HEAD.map((w, i) => (
            <span
              key={`${play}-${i}`}
              className="mr-[0.28em] inline-block will-change-transform"
              style={{
                animation: `card-word-in 620ms ${EASE} both`,
                animationDelay: `${(mode === 'Sections' ? Math.floor(i / 2) : i) * stagger}ms`,
              }}
            >
              {w}
            </span>
          ))}
        </h3>
        <p className="mt-3 max-w-[300px] text-[14px] leading-[19px] tracking-[-0.2px] text-muted">
          The experience layer for modern product teams. Detect, triage, and fix bugs automatically.
        </p>
        <div className="mt-5 flex gap-2.5">
          <span className="rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-black">Request a demo</span>
          <span className="rounded-full bg-white/[0.08] px-3.5 py-2 text-[13px] font-semibold text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
            Join waitlist
          </span>
        </div>
      </div>
    </Frame>
  )
}

/* ── 3. Rotate · CSS keyframe vs transition ──────────────────────────── */
function RotateSlide() {
  const [spin, setSpin] = useState(0)
  return (
    <Frame footer={<FooterBtn onClick={() => setSpin((s) => s + 1)}>Rotate</FooterBtn>}>
      <div className="flex items-start gap-12">
        <div className="flex flex-col items-center gap-4">
          <MonoChip>CSS keyframe</MonoChip>
          <span
            key={spin}
            className="relative block size-[92px] rounded-[18px] bg-[linear-gradient(135deg,#f4f4f5,#9a9aa3)]"
            style={{ animation: spin ? 'card-spin-linear 900ms linear' : undefined }}
          >
            <span className="absolute right-2 top-2 size-3 rounded-full bg-white" />
          </span>
        </div>
        <div className="flex flex-col items-center gap-4">
          <MonoChip>CSS transition</MonoChip>
          <span
            className="relative block size-[92px] rounded-[18px] bg-[linear-gradient(135deg,#f4f4f5,#9a9aa3)]"
            style={{
              transform: `rotate(${spin * 360}deg)`,
              transition: 'transform 900ms cubic-bezier(0.34,1.56,0.64,1)',
            }}
          >
            <span className="absolute right-2 top-2 size-3 rounded-full bg-white" />
          </span>
        </div>
      </div>
    </Frame>
  )
}

/* ── 4. Optical · Geometric / Optical + Show padding ─────────────────── */
function OpticalSlide() {
  const [mode, setMode] = useState('Optical')
  const [pad, setPad] = useState(false)
  const optical = mode === 'Optical'
  return (
    <Frame footer={<Checkbox label="Show Padding" checked={pad} onChange={setPad} />}>
      <div className="absolute left-1/2 top-4 -translate-x-1/2">
        <div className="flex items-center rounded-full bg-white/[0.06] p-1 text-[14px] font-medium">
          {['Geometric', 'Optical'].map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setMode(o)}
              className={`rounded-full px-3.5 py-1.5 transition ${
                mode === o ? 'bg-white/[0.12] text-white' : 'text-muted'
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
      <div className="relative flex items-center gap-3 rounded-full bg-[#16161b] px-5 py-3 shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_12px_24px_-12px_rgba(0,0,0,0.9)]">
        {pad && <span className="absolute inset-0 rounded-full ring-2 ring-inset ring-[#ff5fa2]/40" />}
        <span className="text-[17px] font-semibold tracking-[-0.3px] text-ink">Button</span>
        <span
          className="grid size-7 place-items-center rounded-full bg-white text-black transition-transform duration-[400ms]"
          style={{ transform: `translateX(${optical ? 1.5 : 0}px)`, transitionTimingFunction: EASE }}
        >
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Frame>
  )
}

/* ── 5. Font smoothing · Subpixel / Antialiased ──────────────────────── */
function RenderingSlide() {
  const [mode, setMode] = useState('Antialiased')
  const aa = mode === 'Antialiased'
  return (
    <Frame footer={<Toggle options={['Subpixel', 'Antialiased']} value={mode} onChange={setMode} />}>
      <div className="grid h-full w-full grid-cols-2">
        {[
          { t: 'Subpixel rendering', b: 'Default font smoothing uses subpixel antialiasing on macOS.', on: !aa },
          { t: 'Antialiased rendering', b: 'Grayscale antialiasing produces thinner, crisper light text.', on: aa },
        ].map((p, i) => (
          <div
            key={p.t}
            className={`flex flex-col justify-center px-6 ${i === 0 ? 'border-r border-white/[0.06]' : ''}`}
            style={{ WebkitFontSmoothing: p.on ? 'antialiased' : 'auto', MozOsxFontSmoothing: p.on ? 'grayscale' : 'auto' }}
          >
            <p className="text-[19px] font-semibold leading-[24px] tracking-[-0.4px] text-ink">{p.t}</p>
            <p className="mt-2 text-[14px] leading-[19px] tracking-[-0.1px] text-muted">{p.b}</p>
            <span className="mt-3">
              <Badge on={p.on} />
            </span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/* ── 6. Elevation · Border / Shadow + Show background ────────────────── */
function ElevationSlide() {
  const [mode, setMode] = useState('Shadow')
  const [bg, setBg] = useState(false)
  const shadow = mode === 'Shadow'
  return (
    <Frame footer={<Checkbox label="Show background" checked={bg} onChange={setBg} />}>
      <div
        className="grid size-full place-items-center transition-colors duration-300"
        style={{ background: bg ? '#17171d' : 'transparent' }}
      >
        <div className="flex flex-col items-center gap-6">
          <span
            className="size-24 rounded-[22px] bg-[#1e1e25] transition-all duration-300"
            style={{
              boxShadow: shadow ? '0 22px 44px -12px rgba(0,0,0,0.95), 0 0 30px -8px rgba(255,255,255,0.203), inset 0 1px 0 rgba(255,255,255,0.08)' : 'none',
              border: shadow ? '1px solid transparent' : '1.5px solid rgba(255,255,255,0.22)',
            }}
          />
          <Toggle options={['Border', 'Shadow']} value={mode} onChange={setMode} />
        </div>
      </div>
    </Frame>
  )
}

/* ── 7. Blend · icon filter demo ─────────────────────────────────────── */
const FILTERS = [
  { key: 'None', css: 'none' },
  { key: 'Blend', css: 'saturate(1.6) hue-rotate(-18deg)' },
  { key: 'Noise', css: 'contrast(1.35) brightness(1.08)' },
]
function BlendSlide() {
  const [filter, setFilter] = useState('None')
  const [play, setPlay] = useState(0)
  const css = FILTERS.find((f) => f.key === filter).css
  return (
    <Frame footer={<FooterBtn onClick={() => setPlay((p) => p + 1)}>▶ Play</FooterBtn>}>
      <div className="flex flex-col items-center gap-7">
        <div key={play} className="relative size-[92px]" style={{ filter: css }}>
          <span
            className="absolute left-0 top-0 size-[62px] rounded-[16px] bg-white"
            style={{ animation: play ? 'card-blend-a 900ms cubic-bezier(0.34,1.56,0.64,1)' : undefined }}
          />
          <span
            className="absolute bottom-0 right-0 size-[62px] rounded-[16px] bg-[#22d3ee] mix-blend-screen"
            style={{ animation: play ? 'card-blend-b 900ms cubic-bezier(0.34,1.56,0.64,1)' : undefined }}
          />
        </div>
        <div className="flex items-center gap-2.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`grid size-9 place-items-center rounded-full transition ${
                filter === f.key ? 'bg-[rgba(255,255,255,0.081)] text-vio-l' : 'bg-white/[0.06] text-muted'
              }`}
              title={f.key}
            >
              {f.key === 'None' ? (
                <XMark className="size-3.5" />
              ) : f.key === 'Blend' ? (
                <svg viewBox="0 0 20 20" className="size-4" fill="none">
                  <circle cx="8" cy="10" r="5" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="12" cy="10" r="5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" className="size-4" fill="currentColor">
                  {[4, 8, 12, 16].map((y) =>
                    [4, 8, 12, 16].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />),
                  )}
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>
    </Frame>
  )
}

/* ── 8. Counter · count-up + separator ───────────────────────────────── */
function CounterSlide() {
  const [sep, setSep] = useState(false)
  const [n, setN] = useState(1000)
  const raf = useRef(0)
  const run = () => {
    cancelAnimationFrame(raf.current)
    const start = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - start) / 1100)
      const eased = 1 - Math.pow(1 - p, 3)
      setN(Math.round(eased * 1000))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    setN(0)
    raf.current = requestAnimationFrame(tick)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const shown = sep ? n.toLocaleString('en-US') : String(n)
  return (
    <Frame footer={<FooterBtn onClick={run}>▶ Play</FooterBtn>}>
      <div className="flex flex-col items-center gap-4">
        <span className="rounded-[14px] bg-[#16161b] px-6 py-2.5 font-display text-[38px] font-semibold tabular-nums tracking-[-1px] text-ink shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_16px_32px_-14px_rgba(0,0,0,0.9)]">
          {shown}
        </span>
        <button type="button" onClick={() => setSep((v) => !v)} title="Thousands separator">
          <Badge on={sep} />
        </button>
      </div>
    </Frame>
  )
}

/* ── 9. Padding · nested boxes + Show values ─────────────────────────── */
function PaddingSlide() {
  const [show, setShow] = useState(true)
  return (
    <Frame footer={<Checkbox label="Show Values" checked={show} onChange={setShow} />}>
      <div className="relative">
        {show && (
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-full border border-vio/40 bg-black px-2.5 py-1 font-mono text-[11px] text-vio-l">
            20px
          </span>
        )}
        <div className="relative size-[150px] rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
          {show && (
            <span className="absolute right-3 top-2 rounded-full bg-[#1e1e25] px-2 py-0.5 font-mono text-[11px] text-ink shadow-sm">
              12px
            </span>
          )}
          <div className="size-full rounded-[14px] border border-white/10 bg-[#1a1a20]" />
        </div>
        <span className="mt-4 block text-center font-mono text-[13px] text-muted">padding: 8px</span>
      </div>
    </Frame>
  )
}

/* ── 10. Border · image + Show border ────────────────────────────────── */
function BorderSlide() {
  const [border, setBorder] = useState(false)
  return (
    <Frame footer={<Checkbox label="Show Border" checked={border} onChange={setBorder} />}>
      <div
        className="size-40 overflow-hidden rounded-[28px] transition-all duration-300"
        style={{ boxShadow: border ? '0 0 0 4px #ffffff, 0 0 0 8px rgba(255,255,255,0.18)' : '0 0 0 0 transparent' }}
      >
        <img src={ocean} alt="" className="size-full object-cover" />
      </div>
    </Frame>
  )
}

export const SLIDES = [
  DetailsSlide,
  TextRevealSlide,
  RotateSlide,
  OpticalSlide,
  RenderingSlide,
  ElevationSlide,
  BlendSlide,
  CounterSlide,
  PaddingSlide,
  BorderSlide,
]
const SLIDE_W = CARD_W
const SLIDE_GAP = 14
const PITCH = SLIDE_W + SLIDE_GAP

export default function WorkIntro() {
  const [idx, setIdx] = useState(1) // start on the second card, neighbors peeking
  const [vw, setVw] = useState(typeof window !== 'undefined' ? window.innerWidth : 1280)
  useEffect(() => {
    const onResize = () => setVw(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  // scale the fixed-size cards down so the active card always fits on screen
  const s = Math.min(1, (vw - 24) / SLIDE_W)
  const prev = () => setIdx((i) => Math.max(0, i - 1))
  const next = () => setIdx((i) => Math.min(SLIDES.length - 1, i + 1))
  return (
    <section id="work" className="flex w-full flex-col items-center pt-[120px]">
      <Reveal>
        <span className="v-eyebrow">The details</span>
      </Reveal>
      <Reveal delay={80}>
        <h2 className="v-h2 mt-5 text-center">
          What makes me<em>an exceptional designer?</em>
        </h2>
      </Reveal>

      <Reveal delay={160}>
        <p className="mt-8 max-w-[600px] text-center text-[18px] leading-[1.6] text-fg2">
          I think <em className="font-serif text-[1.12em] italic text-white">a lot</em> about what makes an interface feel great.
          When you go from a good product to a great one, you can <em className="font-serif text-[1.12em] italic text-white">feel</em> the
          difference. It&rsquo;s rarely one thing &mdash; it&rsquo;s a lot of small things that add up.
        </p>
      </Reveal>

      {/* Carousel: viewport clips at the column edges, neighbors peek */}
      <Reveal delay={120} className="w-full">
        <div className="relative mt-[30px] w-full overflow-hidden" style={{ height: CARD_H * s }}>
          <div
            className="flex w-max items-start gap-[14px]"
            style={{
              marginLeft: '50%',
              transformOrigin: 'left top',
              transform: `scale(${s}) translateX(${-SLIDE_W / 2 - idx * PITCH}px)`,
              transition: `transform 700ms ${EASE}`,
              willChange: 'transform',
            }}
          >
            {SLIDES.map((Slide, i) => (
              <div
                key={i}
                style={{
                  opacity: i === idx ? 1 : 0.5,
                  filter: i === idx ? 'none' : 'blur(0.5px)',
                  transition: `opacity 500ms ${EASE}, filter 500ms ${EASE}`,
                  pointerEvents: i === idx ? 'auto' : 'none',
                }}
              >
                <Slide />
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="mt-[32px] flex items-center justify-center gap-3">
        {[
          ['Previous slide', prev, idx === 0, 'M10 3.5 5.5 8l4.5 4.5'],
          ['Next slide', next, idx === SLIDES.length - 1, 'M6 3.5 10.5 8 6 12.5'],
        ].map(([label, onClick, disabled, d]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className="flex size-9 items-center justify-center rounded-full bg-white/[0.07] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition hover:bg-white/[0.12] disabled:opacity-30"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
        <span className="ml-2 font-mono text-[12px] tabular-nums text-muted">
          {String(idx + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
        </span>
      </div>

      <Reveal className="w-full">
        <div className="mx-auto mt-[72px] w-full max-w-[640px] text-center">
          <p className="text-[18px] leading-[1.6] text-fg2">
            In the age of artificial intelligence, shipping fast is no longer an advantage. When anything can be
            replicated in minutes, just building something <em className="font-serif text-[1.12em] italic text-white">isn&rsquo;t</em> enough.
          </p>
          <p className="mt-5 text-[18px] leading-[1.6] text-fg2">
            Products that stand out and last are built extremely well, with intent and extraordinary{' '}
            <em className="font-serif text-[1.12em] italic text-white">care</em>.
          </p>
          <p className="v-grad mx-auto mt-8 w-fit font-display text-[28px] font-medium tracking-[-0.03em]">
            That&rsquo;s what Amirhossein focuses on.
          </p>
        </div>
      </Reveal>
    </section>
  )
}
