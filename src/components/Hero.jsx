import { useEffect, useRef, useState } from 'react'
import jakubLogo from '../assets/jakub-logo.svg'
import { Reveal } from './motion'

function Dot() {
  return (
    <span className="inline-flex size-[9px] shrink-0 items-center justify-center rounded-full bg-white/20">
      <span className="size-[5px] rounded-full bg-black" />
    </span>
  )
}

// a Figma-style annotation chip, dark
function Chip({ children, swatch }) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg bg-[#16161b] py-1 pl-1.5 pr-1.5 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_8px_18px_-10px_rgba(0,0,0,0.9)]">
      {swatch && <span className="size-4 shrink-0 rounded border border-white/15" style={{ background: swatch }} />}
      <span className="whitespace-nowrap font-mono text-xs italic text-muted">{children}</span>
    </div>
  )
}

const TITLE = 'whitespace-nowrap text-[clamp(40px,7.4vw,68px)] font-medium leading-[1.02] tracking-[-0.045em]'

export default function Hero() {
  // the dimension label reads the real size of the selected word
  const boxRef = useRef(null)
  const [size, setSize] = useState(null)
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => setSize([Math.round(el.offsetWidth), Math.round(el.offsetHeight)])
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="relative flex w-full flex-col items-center pt-[84px]">
      {/* a violet bloom behind the title */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[40px] -z-10 h-[420px] w-[760px] -translate-x-1/2 rounded-full opacity-70 blur-[90px]"
        style={{ background: 'radial-gradient(closest-side, rgba(133,120,255,0.42), rgba(108,92,255,0.12) 60%, transparent)' }}
      />

      <Reveal once>
        <span className="v-eyebrow">
          <span className="size-1.5 rounded-full bg-vio2 shadow-[0_0_10px_2px_rgba(133,120,255,0.7)]" />
          Product designer · Yerevan, Armenia
        </span>
      </Reveal>

      <h1 className="sr-only">Elevating your brand, engineering design. Amirhossein Jahangir, product designer.</h1>
      <Reveal once delay={80}>
        <div aria-hidden="true" className="mt-[64px] flex w-full max-w-[720px] flex-col items-center text-center">
          {/* "Elevating" with the colour-code annotation */}
          <div className="relative inline-block">
            <p className={`${TITLE} text-ink`}>Elevating</p>
            <div className="absolute -left-[150px] top-0 hidden -translate-y-full flex-col items-start sm:flex">
              <Chip swatch="#f5f5f7">oklch(0.97 0 0)</Chip>
              <div className="ml-[55px] flex flex-col items-center">
                <span className="h-3 w-px border-l border-dashed border-white/20" />
                <Dot />
              </div>
            </div>
          </div>

          {/* "Your brand, Engineering" with the selection box on Engineering */}
          <div className="flex flex-wrap items-center justify-center gap-x-3">
            <p className={`${TITLE} text-ink`}>Your brand,</p>
            <span ref={boxRef} className="relative inline-block">
              <p className={`${TITLE} text-ink`}>Engineering</p>
              <div className="absolute -top-2 right-[28px] hidden -translate-y-full flex-col items-center sm:flex">
                <Chip>{size ? `${size[0]} × ${size[1]}` : '\u00a0'}</Chip>
                <span className="mt-1 h-2 w-px border-l border-dashed border-white/20" />
                <Dot />
              </div>
              <span className="pointer-events-none absolute -inset-1.5 border border-vio2 bg-[rgba(133,120,255,0.07)]" />
              {['-left-1.5 -top-1.5 -translate-x-1/2 -translate-y-1/2', '-right-1.5 -top-1.5 translate-x-1/2 -translate-y-1/2', '-bottom-1.5 -left-1.5 -translate-x-1/2 translate-y-1/2', '-bottom-1.5 -right-1.5 translate-x-1/2 translate-y-1/2'].map((pos) => (
                <span key={pos} className={`pointer-events-none absolute size-1.5 border border-vio2 bg-black ${pos}`} />
              ))}
            </span>
          </div>

          {/* "Design" in the violet gradient, with the font-name annotation */}
          <div className="relative inline-block">
            <p className="v-grad whitespace-nowrap pr-2 font-serif text-[clamp(46px,8.4vw,80px)] italic leading-[1.05] tracking-[-0.02em]">Design</p>
            <div className="absolute left-full top-1/2 hidden -translate-y-1/2 items-center gap-5 pl-5 sm:flex">
              <span className="h-px w-5 border-t border-dashed border-white/20" />
              <Dot />
              <Chip>font-Instrument Serif</Chip>
            </div>
          </div>
        </div>
      </Reveal>

      {/* byline pill with the 32px spacing annotation */}
      <Reveal once delay={200}>
        <div className="relative mt-[18px] flex flex-col items-center">
          <div className="flex items-center gap-[6px] rounded-full bg-white/[0.05] py-[3px] pl-[5px] pr-[12px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
            <span className="flex size-5 items-center justify-center rounded-full bg-white">
              <img src={jakubLogo} alt="" className="size-4" />
            </span>
            <span className="whitespace-nowrap font-mono text-[14px] italic leading-[22px] tracking-[-0.27px] text-muted">by Amirhossein Jahangir</span>
          </div>
          <div className="relative flex h-8 items-center">
            <span className="h-8 w-8 border-l border-r border-[#fb64b6]/70 bg-[rgba(246,51,154,0.12)]" />
            <span className="absolute left-full ml-2 whitespace-nowrap font-mono text-xs italic text-[#f472b6]">32 px</span>
          </div>
        </div>
      </Reveal>

      {/* CTAs with the "Call To Action" annotation */}
      <Reveal once delay={320}>
        <div className="relative flex items-center gap-2">
          <a href="https://calendly.com/apply-jahan/30min" target="_blank" rel="noreferrer" className="v-btn">
            Book a call with me
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3.5 8h9m0 0L8.75 4.25M12.5 8l-3.75 3.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a href="/works" className="v-btn-ghost">
            See my work
          </a>
          <div className="absolute left-full top-1/2 hidden -translate-y-1/2 items-center gap-2 pl-2 sm:flex">
            <span className="h-px w-4 border-t border-dashed border-white/20" />
            <Dot />
            <Chip>Call To Action</Chip>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
