import { useEffect, useRef, useState } from 'react'
import headshot from '../assets/headshot.png'
import { EASE } from './motion'

const links = [
  { name: 'Work', href: '#work' },
  { name: 'Services', href: '#services' },
  { name: 'Bio', href: '#bio' },
  { name: 'FAQ', href: '#faq' },
]

const SPRING = 'cubic-bezier(.34,1.56,.64,1)'

/* the two designs of this site: this build is v1, the original; v2 is the dark redesign on the main domain */
const VERSIONS = [
  { id: 'v2', name: 'Dark', note: 'The current design', host: 'https://itsjahan.space', dark: true },
  { id: 'v1', name: 'Classic', note: 'The original design', host: 'https://v2.itsjahan.space', dark: false },
]
const CURRENT = 'v1'

function VersionSwitch({ compact }) {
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
    // on phones the menu hangs from the pill's right edge, elsewhere from the button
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
        className={`-mx-1 flex items-center gap-0.5 rounded-[24px] pl-2 pr-1.5 font-inter text-[14px] font-medium leading-[15.68px] tracking-[-0.14px] text-black transition-colors ${
          open ? 'bg-black/[0.06]' : 'hover:bg-black/[0.04]'
        }`}
        style={{ paddingTop: compact ? 5 : 7, paddingBottom: compact ? 5 : 7, transition: `padding 450ms ${EASE}, background-color 200ms` }}
      >
        {CURRENT}
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="text-[#6b6b6b]"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: `transform 420ms ${SPRING}` }}
        >
          <path d="M4.5 6.5 8 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        role="menu"
        aria-label="Site version"
        onKeyDown={onMenuKey}
        className="absolute right-0 top-[calc(100%+12px)] w-[264px] origin-top-right rounded-[18px] border border-[#dedede] bg-white p-1.5 shadow-[0_24px_56px_-22px_rgba(0,0,0,0.28)]"
        style={{
          opacity: open ? 1 : 0,
          transform: open ? 'none' : 'translateY(-6px) scale(0.96)',
          filter: open ? 'none' : 'blur(6px)',
          visibility: open ? 'visible' : 'hidden',
          transition: `opacity 260ms ${EASE}, transform 420ms ${SPRING}, filter 260ms ${EASE}, visibility 0s linear ${open ? '0s' : '420ms'}`,
        }}
      >
        <p className="px-3 pb-1 pt-2 font-inter text-[11px] font-medium uppercase tracking-[0.08em] text-[#8a8a8a]">Site version</p>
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
              className="group flex items-center gap-3 rounded-[12px] px-2.5 py-2 font-inter outline-none transition-colors hover:bg-black/[0.04] focus-visible:bg-black/[0.05]"
              style={{
                opacity: open ? 1 : 0,
                transform: open ? 'none' : 'translateY(-4px)',
                transition: `opacity 300ms ${EASE} ${open ? 60 + i * 50 : 0}ms, transform 420ms ${EASE} ${open ? 60 + i * 50 : 0}ms, background-color 200ms`,
              }}
            >
              {/* a tiny page in that version's colours */}
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 flex-col gap-[3px] rounded-[10px] border border-[#dedede] p-[7px]"
                style={{ background: v.dark ? '#050507' : '#f7f7f8' }}
              >
                <span className="h-[3px] w-[60%] rounded-full" style={{ background: v.dark ? '#f4f4f6' : '#111114' }} />
                <span className="h-[3px] w-[85%] rounded-full" style={{ background: v.dark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)' }} />
                <span className="mt-auto h-[7px] w-[46%] rounded-full" style={{ background: v.dark ? '#f4f4f6' : '#111114' }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2 text-[14px] font-medium tracking-[-0.14px] text-black">
                  {v.name}
                  <span className="text-[11px] text-[#8a8a8a]">{v.id}</span>
                </span>
                <span className="block text-[12.5px] text-[#6b6b6b]">{v.note}</span>
              </span>
              {cur ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-black">
                  <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className="text-[#8a8a8a] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-black"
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

export default function Navigation() {
  // compact once the hero section has been scrolled past
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 550)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {/* spacer preserves the original in-flow height (pt-5 + 45px pill) */}
      <div className="h-[65px]" />

      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center pt-5">
        <nav
          className="pointer-events-auto relative flex items-center rounded-[32px] border border-[#dedede] bg-white/85 px-[8px] backdrop-blur-md"
          style={{
            height: compact ? 40 : 45,
            gap: compact ? 20 : 'clamp(14px, 4.5vw, 64px)',
            boxShadow: compact ? '0 8px 24px -12px rgba(0,0,0,0.18)' : '0 0 0 rgba(0,0,0,0)',
            transition: `height 450ms ${EASE}, box-shadow 450ms ${EASE}`,
          }}
        >
          <a href="/" aria-label="Amirhossein Jahangir, home" className="flex shrink-0 items-center gap-2">
            <img
              src={headshot}
              alt="Amirhossein Jahangir"
              className="rounded-full object-cover"
              style={{ width: compact ? 23 : 27, height: compact ? 23 : 27, transition: `width 450ms ${EASE}, height 450ms ${EASE}` }}
            />
            {/* on phones the avatar stands in for the name, to leave room for the actions */}
            <span className="hidden whitespace-nowrap font-satoshi text-[14px] font-bold leading-[15.68px] tracking-[-0.14px] text-black sm:inline">
              Amirhossein Jahangir
            </span>
          </a>

          <div className="flex items-center gap-4">
            {/* the link group collapses away in compact mode */}
            <div
              className="hidden items-center gap-4 overflow-hidden md:flex"
              style={{
                maxWidth: compact ? 0 : 320,
                opacity: compact ? 0 : 1,
                filter: compact ? 'blur(4px)' : 'blur(0px)',
                transition: `max-width 450ms ${EASE}, opacity 350ms ${EASE}, filter 350ms ${EASE}`,
              }}
              aria-hidden={compact}
            >
              {links.map((link) => (
                <a
                  key={link.name}
                  href={link.name === 'Work' ? '/works' : link.href}
                  tabIndex={compact ? -1 : 0}
                  className="whitespace-nowrap font-inter text-[14px] font-medium leading-[15.68px] tracking-[-0.14px] text-black"
                >
                  {link.name}
                </a>
              ))}
            </div>

            <VersionSwitch compact={compact} />

            {/* icon only on phones, where the pill has no room for the label */}
            <a
              href="/amirhossein-jahangir-cv.pdf"
              download="Amirhossein-Jahangir-CV.pdf"
              aria-label="Download my CV"
              className="-mx-2 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[24px] px-2 font-inter text-[14px] font-medium leading-[15.68px] tracking-[-0.14px] text-black transition-colors hover:bg-black/[0.04]"
              style={{
                paddingTop: compact ? 5 : 7,
                paddingBottom: compact ? 5 : 7,
                transition: `padding 450ms ${EASE}`,
              }}
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2.5v8m0 0L4.75 7.25M8 10.5l3.25-3.25M3 13.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="hidden sm:inline">Download my CV</span>
            </a>

            <a
              href="https://calendly.com/apply-jahan/30min"
              target="_blank"
              rel="noreferrer"
              className="shrink-0 whitespace-nowrap rounded-[24px] border border-[#dedede] bg-[#fafafa] px-[13px] font-inter text-[14px] font-medium leading-[15.68px] tracking-[-0.14px] text-black shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
              style={{
                paddingTop: compact ? 5 : 7,
                paddingBottom: compact ? 5 : 7,
                transition: `padding 450ms ${EASE}`,
              }}
            >
              Book a call
            </a>
          </div>
        </nav>
      </div>
    </>
  )
}
