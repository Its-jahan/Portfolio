import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../motion'
import { timeline } from '../Bio'
import { PROJECTS } from '../../pages/Works'

const stats = [
  { value: 2020, from: 2012, label: 'Designing since', note: 'Freelance from day one', tag: 'Start' },
  { value: timeline.length, label: 'Roles, all remote', note: 'Studios, startups and my own', tag: 'CV' },
  { value: PROJECTS.length, label: 'Projects in this portfolio', note: 'Dashboards, landings, apps', tag: 'Work' },
  { value: 4, label: 'Core disciplines', note: 'UI/UX, systems, motion, accessibility', tag: 'Craft' },
]

/* counts up once, the first time the strip comes into view */
function Count({ to, from = 0, go }) {
  const [v, setV] = useState(reducedMotion() ? to : from)
  useEffect(() => {
    if (!go || reducedMotion()) return
    let raf
    const t0 = performance.now()
    const D = 1300
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / D)
      const e = 1 - Math.pow(1 - p, 4)
      setV(Math.round(from + (to - from) * e))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [go, to, from])
  return <span className="tabular-nums">{v}</span>
}

export default function Stats() {
  const ref = useRef(null)
  const [go, setGo] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setGo(true), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className="grid grid-cols-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:grid-cols-4">
      {stats.map((s, i) => (
        <div
          key={s.label}
          className={`relative border-white/[0.06] px-[clamp(20px,3vw,32px)] py-8 ${i % 2 === 0 ? 'border-r' : ''} ${
            i < 2 ? 'border-b lg:border-b-0' : ''
          } ${i === 1 ? 'lg:border-r' : ''}`}
          style={{
            opacity: go ? 1 : 0,
            transform: go ? 'none' : 'translateY(16px)',
            filter: go ? 'none' : 'blur(8px)',
            transition: `opacity 900ms cubic-bezier(.16,1,.3,1) ${i * 90}ms, transform 1000ms cubic-bezier(.16,1,.3,1) ${i * 90}ms, filter 900ms cubic-bezier(.16,1,.3,1) ${i * 90}ms`,
          }}
        >
          <span className="absolute right-[clamp(20px,3vw,32px)] top-8 font-mono text-[10.5px] text-subtle">{s.tag}</span>
          <p className="font-display text-[clamp(40px,4.6vw,56px)] font-medium leading-none tracking-[-0.04em] text-white">
            <Count to={s.value} from={s.from ?? 0} go={go} />
          </p>
          <p className="mt-4 text-[14px] font-medium text-ink">{s.label}</p>
          <p className="mt-1 text-[12.5px] leading-[1.5] text-muted">{s.note}</p>
        </div>
      ))}
    </div>
  )
}
