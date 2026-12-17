import { Section } from './Section'
import { Reveal } from '../motion'

// Reverse-chronological by start date. Every role is remote.
const rows = [
  { when: 'Sep 2025 → Now', role: 'Founder', co: 'GerdoAI', type: 'Founder', now: true },
  {
    when: 'Aug → Dec 2026',
    role: 'UI/UX Designer',
    co: 'Blazing Boost',
    type: 'Remote',
    note: 'Product and visual design across gaming and SEO pages, plus banners.',
  },
  {
    when: 'May → Dec 2024',
    role: 'UI Designer & Motion Designer',
    co: 'micro1',
    type: 'Contract',
    note: 'UI across the product, dashboard design and prototyping, and motion graphics for marketing.',
  },
  { when: '2023 → 2026', role: 'Product Designer', co: 'Creator Core', type: 'Remote' },
  { when: '2023 → 2025', role: 'Product Designer', co: 'Qclay', type: 'Contract' },
  { when: '2022 → 2025', role: 'Design Lead', co: 'Ace Agency', type: 'Freelance' },
  { when: 'Apr 2020 → Now', role: 'UI/UX Designer', co: 'Self-employed', type: 'Freelance', now: true },
]

export default function Experience() {
  return (
    <Section id="experience">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
        <div>
          <div className="lg:sticky lg:top-[120px]">
            <Reveal>
              <span className="v-eyebrow">Experience</span>
              <h2 className="v-h2 mt-5">
                Six years,<em>all remote.</em>
              </h2>
              <p className="v-lede mt-6 max-w-[360px]">
                Freelance since 2020, alongside roles at studios and startups — and now building GerdoAI. Based in
                Yerevan, Armenia.
              </p>
              <a
                href="/amirhossein-jahangir-cv.pdf"
                download="Amirhossein-Jahangir-CV.pdf"
                className="v-btn-ghost v-btn-ghost--sm mt-6"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2.5v8m0 0L4.75 7.25M8 10.5l3.25-3.25M3 13.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Download my CV
              </a>
            </Reveal>
          </div>
        </div>

        <Reveal delay={120}>
          <div className="v-panel overflow-hidden !rounded-[24px]">
            <div className="hidden grid-cols-[150px_1fr_130px_96px] gap-4 px-6 py-3.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-subtle shadow-[inset_0_-1px_0_rgba(255,255,255,0.075)] md:grid">
              <span>When</span>
              <span>Role</span>
              <span>Company</span>
              <span className="text-right">Type</span>
            </div>
            <ul>
              {rows.map((r) => (
                <li
                  key={r.co + r.when}
                  className="group relative grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-6 py-4 transition-colors duration-300 hover:bg-white/[0.025] md:grid-cols-[150px_1fr_130px_96px] md:items-center [&:not(:last-child)]:shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)]"
                >
                  <span className="absolute inset-y-3 left-0 w-[2px] scale-y-0 rounded-full bg-vio2 transition-transform duration-500 group-hover:scale-y-100" />
                  <span className="order-3 col-span-2 font-mono text-[11.5px] text-muted md:order-none md:col-span-1">{r.when}</span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-[15px] font-medium text-ink">
                      {r.role}
                      {r.now && <span className="size-1.5 rounded-full bg-live shadow-[0_0_8px_1px_rgba(61,220,132,0.6)]" />}
                    </span>
                    <span className="text-[13px] text-muted md:hidden">{r.co}</span>
                    {r.note && <span className="mt-1 block text-[12.5px] leading-[1.5] text-subtle">{r.note}</span>}
                  </span>
                  <span className="hidden text-[14px] text-fg2 md:block">{r.co}</span>
                  <span className="justify-self-end">
                    <span
                      className={`inline-flex h-6 items-center rounded-full px-2.5 text-[11.5px] font-medium ${
                        r.type === 'Founder'
                          ? 'bg-vio/20 text-vio-l shadow-[inset_0_0_0_1px_rgba(133,120,255,0.3)]'
                          : 'bg-white/[0.06] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
                      }`}
                    >
                      {r.type}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
