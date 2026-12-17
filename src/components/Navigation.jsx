import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import headshot from '../assets/headshot.png'
import { EASE } from './motion'

const links = [
  { name: 'Work', id: 'work' },
  { name: 'Details', id: 'details' },
  { name: 'Process', id: 'process' },
  { name: 'Experience', id: 'experience' },
  { name: 'FAQ', id: 'faq' },
]

function DownloadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2.5v8m0 0L4.75 7.25M8 10.5l3.25-3.25M3 13.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Navigation() {
  const home = typeof window === 'undefined' || window.location.pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState(null)
  const listRef = useRef(null)
  const [pill, setPill] = useState(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // which section is under the nav: the last one whose top has passed a line near the top
  useEffect(() => {
    if (!home) return
    let raf = 0
    const spy = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      let cur = null
      for (const l of links) {
        const el = document.getElementById(l.id)
        if (el && el.getBoundingClientRect().top < line) cur = l.id
      }
      setActive(cur)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(spy)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    spy()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [home])

  // the highlight slides under the active link
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list || !active) return setPill(null)
    const a = list.querySelector(`[data-id="${active}"]`)
    if (a) setPill({ x: a.offsetLeft, w: a.offsetWidth })
  }, [active])

  return (
    <>
      <div className="h-[76px]" />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4">
        <nav
          className="pointer-events-auto mx-auto flex h-[52px] w-full max-w-[1216px] items-center justify-between gap-3 rounded-full bg-[rgba(24,24,29,0.72)] pl-2 pr-2 [-webkit-backdrop-filter:blur(28px)_saturate(1.6)] [backdrop-filter:blur(28px)_saturate(1.6)]"
          style={{
            boxShadow: scrolled
              ? 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 18px 44px -18px rgba(0,0,0,0.95)'
              : 'inset 0 0 0 1px rgba(255,255,255,0.05), 0 18px 40px -26px rgba(0,0,0,0.9)',
            transition: `box-shadow 450ms ${EASE}`,
          }}
        >
          <a href="/" className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-3">
            <img src={headshot} alt="" className="size-8 rounded-full object-cover ring-1 ring-white/15" />
            <span className="flex flex-col leading-none">
              <span className="whitespace-nowrap text-[14px] font-semibold tracking-[-0.01em] text-ink">Amirhossein Jahangir</span>
              <span className="mt-1 hidden whitespace-nowrap text-[11px] text-muted sm:block">Product designer</span>
            </span>
          </a>

          <div ref={listRef} className="relative hidden items-center lg:flex">
            <span
              aria-hidden="true"
              className="absolute top-1/2 h-8 -translate-y-1/2 rounded-full bg-white/[0.07] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"
              style={{
                left: pill ? pill.x : 0,
                width: pill ? pill.w : 0,
                opacity: pill ? 1 : 0,
                transition: `left 500ms ${EASE}, width 500ms ${EASE}, opacity 300ms ${EASE}`,
              }}
            />
            {links.map((l) => (
              <a
                key={l.id}
                data-id={l.id}
                href={home ? `#${l.id}` : `/#${l.id}`}
                aria-current={active === l.id ? 'true' : undefined}
                className={`relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-300 ${
                  active === l.id ? 'text-white' : 'text-fg2 hover:text-white'
                }`}
              >
                {l.name}
              </a>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href="/amirhossein-jahangir-cv.pdf"
              download="Amirhossein-Jahangir-CV.pdf"
              aria-label="Download my CV"
              className="v-btn-ghost v-btn-ghost--sm !h-[36px] !bg-transparent !px-3 hover:!bg-white/[0.07]"
            >
              <DownloadIcon />
              <span className="hidden sm:inline">Download my CV</span>
            </a>
            <a href="https://calendly.com/apply-jahan/30min" target="_blank" rel="noreferrer" className="v-btn v-btn--sm !h-[36px]">
              Book a call
            </a>
          </div>
        </nav>
      </div>
    </>
  )
}
