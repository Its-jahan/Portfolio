import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import headshot from '../assets/headshot.webp'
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
    <div ref={wrap} className="relative">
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
        className={`flex h-10 items-center gap-1 rounded-full pl-3.5 pr-3 text-[14px] font-medium transition-colors duration-300 ${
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
        className="absolute right-0 top-[calc(100%+16px)] w-[264px] origin-top-right rounded-[18px] bg-black p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),0_24px_56px_-20px_rgba(0,0,0,0.95)]"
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

function MenuIcon({ open }) {
  const line = (y, rot) => ({
    transform: open ? `translateY(${8 - y}px) rotate(${rot}deg)` : 'none',
    transformOrigin: 'center',
    transformBox: 'fill-box',
    transition: `transform 420ms ${SPRING}`,
  })
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="4.25" width="13" height="1.5" rx="0.75" fill="currentColor" style={line(5, 45)} />
      <rect x="1.5" y="10.25" width="13" height="1.5" rx="0.75" fill="currentColor" style={line(11, -45)} />
    </svg>
  )
}

const CV = { href: '/amirhossein-jahangir-cv.pdf', file: 'Amirhossein-Jahangir-CV.pdf' }
const BOOK = 'https://calendly.com/apply-jahan/30min'

export default function Navigation() {
  const home = typeof window === 'undefined' || window.location.pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState(null)
  const [menu, setMenu] = useState(false)
  const listRef = useRef(null)
  const menuBtn = useRef(null)
  const panel = useRef(null)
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

  // the small-screen menu closes on Escape, on a tap outside it, and once the bar is wide enough
  useEffect(() => {
    if (!menu) return
    const onDown = (e) => {
      if (!panel.current?.contains(e.target) && !menuBtn.current?.contains(e.target)) setMenu(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenu(false)
        menuBtn.current?.focus()
      }
    }
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => wide.matches && setMenu(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [menu])

  const sectionHref = (id) => (home ? `#${id}` : `/#${id}`)
  const versionHref = (v) =>
    typeof window === 'undefined' ? v.host : v.host + window.location.pathname + window.location.search + window.location.hash
  const reveal = (i) => ({
    opacity: menu ? 1 : 0,
    transform: menu ? 'none' : 'translateY(-6px)',
    transition: `opacity 300ms ${EASE} ${menu ? 50 + i * 35 : 0}ms, transform 460ms ${EASE} ${menu ? 50 + i * 35 : 0}ms, background-color 200ms`,
  })

  return (
    <>
      <div className="h-20" />
      {/* the bar lines up with the page: its avatar and its last button sit on the sections' content edges */}
      <div className="v-stagewait pointer-events-none fixed inset-x-0 top-0 z-50 pt-3">
        <div className="mx-auto w-full max-w-[1240px] px-[calc(clamp(20px,4vw,48px)-8px)]">
          <nav
            aria-label="Main"
            className="pointer-events-auto relative grid h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-full bg-[rgba(0,0,0,0.72)] px-2 [-webkit-backdrop-filter:blur(28px)_saturate(1.6)] [backdrop-filter:blur(28px)_saturate(1.6)] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
            style={{
              boxShadow: scrolled || menu
                ? 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 18px 44px -18px rgba(0,0,0,0.95)'
                : 'inset 0 0 0 1px rgba(255,255,255,0.05), 0 18px 40px -26px rgba(0,0,0,0.9)',
              transition: `box-shadow 450ms ${EASE}`,
            }}
          >
            <a
              href="/"
              aria-label="Amirhossein Jahangir, home"
              className="flex h-10 min-w-0 max-w-full items-center gap-2.5 justify-self-start rounded-full pl-1 pr-3"
            >
              <img src={headshot} alt="" className="size-8 shrink-0 rounded-full object-cover ring-1 ring-white/15" />
              <span className="flex min-w-0 flex-col leading-none max-[359px]:hidden">
                {/* phones: the first name only, so the bar keeps room for its two buttons */}
                <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-ink">
                  Amirhossein<span className="max-sm:hidden"> Jahangir</span>
                </span>
                <span className="mt-1 truncate text-[11.5px] text-muted max-sm:hidden">Product designer</span>
              </span>
            </a>

            <div ref={listRef} className="relative hidden items-center lg:flex">
              <span
                aria-hidden="true"
                className="absolute top-0 h-10 rounded-full bg-white/[0.07] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"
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
                  href={sectionHref(l.id)}
                  aria-current={active === l.id ? 'true' : undefined}
                  className={`relative flex h-10 items-center rounded-full px-4 text-[14px] font-medium transition-colors duration-300 ${
                    active === l.id ? 'text-white' : 'text-fg2 hover:text-white'
                  }`}
                >
                  {l.name}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-1 justify-self-end">
              <div className="hidden items-center gap-1 lg:flex">
                <VersionSwitch />
                <a
                  href={CV.href}
                  download={CV.file}
                  aria-label="Download my CV"
                  className="flex h-10 items-center gap-2 rounded-full px-3.5 text-[14px] font-medium text-fg2 transition-colors duration-300 hover:bg-white/[0.07] hover:text-white"
                >
                  <DownloadIcon />
                  <span className="xl:hidden">CV</span>
                  <span className="hidden xl:inline">Download my CV</span>
                </a>
              </div>
              <a href={BOOK} target="_blank" rel="noreferrer" className="v-btn v-btn--nav">
                Book a call
              </a>
              <button
                ref={menuBtn}
                type="button"
                aria-expanded={menu}
                aria-controls="nav-menu"
                aria-label={menu ? 'Close menu' : 'Open menu'}
                onClick={() => setMenu((m) => !m)}
                className={`flex size-10 items-center justify-center rounded-full text-white transition-colors duration-300 lg:hidden ${
                  menu ? 'bg-white/[0.12]' : 'bg-white/[0.06] hover:bg-white/[0.1]'
                }`}
              >
                <MenuIcon open={menu} />
              </button>
            </div>

            {/* small screens: sections, the CV and the version, in a panel under the bar. Its fill is
                solid: inside the bar's backdrop blur, Chrome lets the page show through a near-opaque one */}
            <div
              id="nav-menu"
              ref={panel}
              inert={!menu}
              className="absolute inset-x-0 top-[calc(100%+8px)] origin-top rounded-[24px] bg-black p-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),0_28px_60px_-24px_rgba(0,0,0,0.95)] lg:hidden"
              style={{
                opacity: menu ? 1 : 0,
                transform: menu ? 'none' : 'translateY(-8px) scale(0.98)',
                filter: menu ? 'none' : 'blur(6px)',
                visibility: menu ? 'visible' : 'hidden',
                transition: `opacity 260ms ${EASE}, transform 460ms ${SPRING}, filter 260ms ${EASE}, visibility 0s linear ${menu ? '0s' : '460ms'}`,
              }}
            >
              <ul>
                {links.map((l, i) => (
                  <li key={l.id}>
                    <a
                      href={sectionHref(l.id)}
                      onClick={() => setMenu(false)}
                      aria-current={active === l.id ? 'true' : undefined}
                      className={`flex h-12 items-center justify-between rounded-[16px] px-4 text-[16px] font-medium outline-none transition-colors focus-visible:bg-white/[0.08] ${
                        active === l.id ? 'bg-white/[0.07] text-white' : 'text-fg2 hover:bg-white/[0.05] hover:text-white'
                      }`}
                      style={reveal(i)}
                    >
                      {l.name}
                      <span className="font-mono text-[11px] text-subtle">{String(i + 1).padStart(2, '0')}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mx-2 my-2 h-px bg-white/[0.08]" />
              <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2" style={reveal(links.length)}>
                <a
                  href={CV.href}
                  download={CV.file}
                  className="flex h-12 items-center justify-center gap-2 rounded-[16px] bg-white/[0.06] text-[14px] font-medium text-white transition-colors hover:bg-white/[0.1]"
                >
                  <DownloadIcon />
                  Download my CV
                </a>
                <div role="group" aria-label="Site version" className="grid h-12 grid-cols-2 gap-1 rounded-[16px] bg-white/[0.06] p-1">
                  {VERSIONS.map((v) => {
                    const cur = v.id === CURRENT
                    return (
                      <a
                        key={v.id}
                        href={versionHref(v)}
                        aria-current={cur ? 'page' : undefined}
                        onClick={(e) => {
                          if (cur) {
                            e.preventDefault()
                            setMenu(false)
                          }
                        }}
                        className={`flex items-center justify-center gap-1.5 rounded-[12px] text-[13px] font-medium transition-colors ${
                          cur ? 'bg-white text-black' : 'text-fg2 hover:text-white'
                        }`}
                      >
                        {v.name}
                        <span className={`font-mono text-[10.5px] ${cur ? 'text-black/50' : 'text-subtle'}`}>{v.id}</span>
                      </a>
                    )
                  })}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </div>
    </>
  )
}
