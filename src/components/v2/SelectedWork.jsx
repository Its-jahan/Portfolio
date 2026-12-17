import { useMemo, useState } from 'react'
import { PROJECTS } from '../../pages/Works'
import { Section, SectionHead, Arrow } from './Section'
import { Reveal, EASE } from '../motion'

// small local covers (the originals are full-page PNGs of several MB)
const thumbs = import.meta.glob('../../assets/thumbs/*.webp', { eager: true, import: 'default' })
const thumb = (slug) => thumbs[`../../assets/thumbs/${slug}.webp`]

const GROUPS = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'dashboard', label: 'Dashboards', match: (p) => p.type === 'dashboard' },
  { key: 'landing', label: 'Websites', match: (p) => p.type === 'landing' },
  { key: 'mobile', label: 'Mobile', match: (p) => p.type === 'mobile' },
  { key: 'more', label: 'Explorations', match: (p) => p.type === 'video' || p.type === 'gallery' },
]
const KIND = { dashboard: 'Dashboard', landing: 'Website', mobile: 'Mobile', video: 'Video', gallery: 'Concepts' }
const PORTRAIT = new Set(['perr', 'murray'])
const FIRST = 6

function Card({ p, i, anim }) {
  const src = thumb(p.slug)
  const portrait = PORTRAIT.has(p.slug)
  return (
    <a
      href={`/works/${p.slug}`}
      className="group v-panel v-light flex h-full flex-col !rounded-[22px] p-2 transition-[box-shadow,transform] duration-500 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.165),0_30px_60px_-30px_rgba(255,255,255,0.248)]"
      style={anim ? { animation: `v-card-in 900ms ${EASE} ${i * 70}ms both` } : undefined}
    >
      <div className="flex items-center justify-between px-2.5 pb-2.5 pt-1.5">
        <span className="inline-flex items-center gap-2 text-[12px] font-medium text-fg2">
          <span className="size-1.5 rounded-full bg-vio2 shadow-[0_0_8px_1px_rgba(255,255,255,0.3)]" />
          {KIND[p.type]}
        </span>
        <span className="font-mono text-[11px] text-subtle">{p.id}</span>
      </div>

      <div className="relative aspect-[16/10] overflow-hidden rounded-[15px] bg-[#0f0f14] ring-1 ring-white/[0.06]">
        {portrait ? (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_100%,rgba(255,255,255,0.158),transparent_70%)]" />
            <img
              src={src}
              alt=""
              loading="lazy"
              className="absolute left-1/2 top-[9%] h-[112%] -translate-x-1/2 rounded-[18px] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_24px_40px_-16px_rgba(0,0,0,0.9)] transition-transform duration-[900ms] group-hover:-translate-y-2"
              style={{ transitionTimingFunction: EASE }}
            />
          </>
        ) : (
          <img
            src={src}
            alt=""
            loading="lazy"
            className="size-full object-cover object-top transition-transform duration-[900ms] group-hover:scale-[1.04]"
            style={{ transitionTimingFunction: EASE }}
          />
        )}
        {p.video && (
          <span className="v-chip absolute bottom-3 left-3 !h-7 !text-[11.5px]">
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2 1.2v7.6L8.6 5z" fill="currentColor" />
            </svg>
            Video
          </span>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,rgba(12,12,16,0.5))]" />
      </div>

      <div className="flex flex-1 items-end justify-between gap-4 px-2.5 pb-2 pt-4">
        <div className="min-w-0">
          <p className="text-[12px] text-muted">{p.tag}</p>
          <h3 className="mt-1 text-[19px] font-medium tracking-[-0.02em] text-white">{p.title}</h3>
          <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-[1.5] text-muted">{p.desc}</p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-black shadow-[0_8px_20px_-10px_rgba(255,255,255,0.45)] transition-transform duration-500 group-hover:-rotate-45">
          <Arrow />
        </span>
      </div>
    </a>
  )
}

export default function SelectedWork() {
  const [group, setGroup] = useState('all')
  const [more, setMore] = useState(false)
  const [anim, setAnim] = useState(false) // cards only stagger in after a filter change
  const list = useMemo(() => PROJECTS.filter(GROUPS.find((g) => g.key === group).match), [group])
  const shown = group === 'all' && !more ? list.slice(0, FIRST) : list

  return (
    <Section id="work">
      <SectionHead
        eyebrow="Portfolio"
        title="Selected work,"
        em="dashboards to apps."
        action={
          <a href="/works" className="v-btn-ghost v-btn-ghost--sm">
            All works <Arrow size={12} />
          </a>
        }
      >
        {PROJECTS.length} projects across product, web and mobile. Each card opens the case study with every page.
      </SectionHead>

      <Reveal delay={80}>
        <div className="v-nolines -mx-1 mt-12 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filter projects">
          {GROUPS.map((g) => {
            const n = PROJECTS.filter(g.match).length
            const on = g.key === group
            return (
              <button
                key={g.key}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setAnim(true)
                  setGroup(g.key)
                  setMore(false)
                }}
                className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors duration-300 ${
                  on
                    ? 'bg-white text-black'
                    : 'bg-white/[0.05] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] hover:bg-white/[0.09] hover:text-white'
                }`}
              >
                {g.label}
                <span className={`font-mono text-[11px] ${on ? 'text-black/50' : 'text-subtle'}`}>{n}</span>
              </button>
            )
          })}
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div key={group + String(more)} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p, i) => (
            <Card key={p.slug} p={p} i={i} anim={anim} />
          ))}
        </div>
      </Reveal>

      {group === 'all' && list.length > FIRST && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => { setAnim(true); setMore((m) => !m) }} className="v-btn-ghost v-btn-ghost--sm">
            {more ? 'Show less' : 'Show more'}
            <span className="font-mono text-[11px] text-muted">
              {shown.length} of {list.length}
            </span>
          </button>
        </div>
      )}
    </Section>
  )
}
