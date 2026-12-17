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

const SPRING = 'cubic-bezier(.34,1.56,.64,1)'

/* the two designs of this site: this build is v2; v1 is kept on its own subdomain */
const VERSIONS = [
  { id: 'v2', name: 'Dark', note: 'The current design', host: 'https://itsjahan.space', dark: true },
  { id: 'v1', name: 'Classic', note: 'The original design', host: 'https://v2.itsjahan.space', dark: false },
]
const CURRENT = 'v2'

function VersionSwitch() {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const btn = useRef(null)
  const items = useRef([])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!wrap.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btn.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const focusItem = (i) => items.current[(i + VERSIONS.length) % VERSIONS.length]?.focus()
  const onMenuKey = (e) => {
    const i = items.current.indexOf(document.activeElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      focusItem(i + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusItem(i - 1)
    } else if (e.key === 'Tab') setOpen(false)
  }
  const href = (v) =>
    typeof window === 'undefined' ? v.host : v.host + window.location.pathname + window.location.search + window.location.hash

  return (
    // on phones the menu hangs from the bar's right edge, elsewhere from the button
    <div ref={wrap} className="sm:relative">
      <button
        ref={btn}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Site version: ${CURRENT}. Switch version`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
            requestAnimationFrame(() => focusItem(0))
          }
        }}
        className={`flex h-[36px] items-center gap-1 rounded-full pl-3 pr-2.5 font-mono text-[12.5px] transition-colors duration-300 ${
          open ? 'bg-white/[0.08] text-white' : 'text-fg2 hover:bg-white/[0.07] hover:text-white'
        }`}
      >
        {CURRENT}
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: `transform 420ms ${SPRING}` }}
        >
          <path d="M4.5 6.5 8 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        role="menu"
        aria-label="Site version"
        onKeyDown={onMenuKey}
        className="absolute right-0 top-[calc(100%+12px)] w-[264px] origin-top-right rounded-[18px] bg-[rgba(20,20,25,0.985)] p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),0_24px_56px_-20px_rgba(0,0,0,0.95)] [-webkit-backdrop-filter:blur(24px)] [backdrop-filter:blur(24px)]"
        style={{
          opacity: open ? 1 : 0,
          transform: open ? 'none' : 'translateY(-6px) scale(0.96)',
          filter: open ? 'none' : 'blur(6px)',
          visibility: open ? 'visible' : 'hidden',
          transition: `opacity 260ms ${EASE}, transform 420ms ${SPRING}, filter 260ms ${EASE}, visibility 0s linear ${open ? '0s' : '420ms'}`,
        }}
      >
        <p className="px-3 pb-1 pt-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-subtle">Site version</p>
        {VERSIONS.map((v, i) => {
          const cur = v.id === CURRENT
          return (
            <a
              key={v.id}
              ref={(el) => (items.current[i] = el)}
              role="menuitem"
              href={href(v)}
              tabIndex={open ? 0 : -1}
              aria-current={cur ? 'page' : undefined}
              onClick={(e) => {
                if (cur) {
                  e.preventDefault()
                  setOpen(false)
                }
              }}
              className="group flex items-center gap-3 rounded-[12px] px-2.5 py-2 outline-none transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.07]"
              style={{
                opacity: open ? 1 : 0,
                transform: open ? 'none' : 'translateY(-4px)',
                transition: `opacity 300ms ${EASE} ${open ? 60 + i * 50 : 0}ms, transform 420ms ${EASE} ${open ? 60 + i * 50 : 0}ms, background-color 200ms`,
              }}
            >
              {/* a tiny page in that version's colours */}
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 flex-col gap-[3px] rounded-[10px] p-[7px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
                style={{ background: v.dark ? '#050507' : '#f4f4f6' }}
              >
                <span className="h-[3px] w-[60%] rounded-full" style={{ background: v.dark ? '#f4f4f6' : '#111114' }} />
                <span className="h-[3px] w-[85%] rounded-full" style={{ background: v.dark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)' }} />
                <span className="mt-auto h-[7px] w-[46%] rounded-full" style={{ background: v.dark ? '#f4f4f6' : '#111114' }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2 text-[13.5px] font-medium text-ink">
                  {v.name}
                  <span className="font-mono text-[10.5px] text-subtle">{v.id}</span>
                </span>
                <span className="block text-[12px] text-muted">{v.note}</span>
              </span>
              {cur ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-white">
                  <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className="text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                >
                  <path d="M5 11 11 5m0 0H6m5 0v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </a>
          )
        })}
      </div>
    </div>
  )
}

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
          className="pointer-events-auto relative mx-auto flex h-[52px] w-full max-w-[1216px] items-center justify-between gap-3 rounded-full bg-[rgba(24,24,29,0.72)] pl-2 pr-2 [-webkit-backdrop-filter:blur(28px)_saturate(1.6)] [backdrop-filter:blur(28px)_saturate(1.6)]"
          style={{
            boxShadow: scrolled
              ? 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 18px 44px -18px rgba(0,0,0,0.95)'
              : 'inset 0 0 0 1px rgba(255,255,255,0.05), 0 18px 40px -26px rgba(0,0,0,0.9)',
            transition: `box-shadow 450ms ${EASE}`,
          }}
        >
          <a href="/" aria-label="Amirhossein Jahangir, home" className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-1 sm:pr-3">
            <img src={headshot} alt="" className="size-8 rounded-full object-cover ring-1 ring-white/15" />
            {/* on phones the avatar stands in for the name, to leave room for the actions */}
            <span className="hidden flex-col leading-none sm:flex">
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

          <div className="flex shrink-0 items-center gap-1">
            <VersionSwitch />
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
