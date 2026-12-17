import waxSeal from '../assets/Stamped.svg'
import { StatueGlitch } from './Bio'
import { Reveal } from './motion'
import { Arrow } from './v2/Section'

const recent = [
  { co: 'GerdoAI', role: 'Founder', when: '2025 → Now', live: true },
  { co: 'Blazing Boost', role: 'UI/UX Designer', when: '2026' },
  { co: 'micro1', role: 'UI & Motion Designer', when: '2024' },
  { co: 'Creator Core', role: 'Product Designer', when: '2023 → 2026' },
]

export default function Hero() {
  return (
    <section className="relative px-[clamp(20px,4vw,48px)] pb-[clamp(64px,8vw,104px)] pt-[clamp(48px,7vw,96px)]">
      {/* violet bloom behind the title */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-10%] top-[-140px] h-[520px] w-[80%] bg-[radial-gradient(closest-side,rgba(108,92,255,0.22),rgba(108,92,255,0.06)_55%,transparent)] blur-[10px]"
      />

      <Reveal>
        <span className="v-eyebrow">
          <span className="size-1.5 rounded-full bg-live shadow-[0_0_8px_1px_rgba(61,220,132,0.6)]" />
          Product designer · Yerevan, Armenia
        </span>
      </Reveal>
      <Reveal delay={80}>
        <h1 className="v-hero-title relative mt-6 max-w-[1100px]">
          I make complex systems
          <span className="v-grad block pb-[0.06em]">feel quietly intelligent.</span>
        </h1>
      </Reveal>

      <div className="mt-[clamp(40px,5vw,64px)] grid gap-5 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
        {/* the studio panel: the bust on an engineering grid */}
        <Reveal delay={160} className="h-full">
          <div className="v-panel v-light relative h-[clamp(400px,42vw,500px)] overflow-hidden">
            <div className="v-gridlines absolute inset-0 [mask-image:radial-gradient(70%_70%_at_50%_45%,#000,transparent)]" />
            <div
              aria-hidden="true"
              className="absolute bottom-[-18%] left-1/2 h-[60%] w-[70%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(108,92,255,0.4),rgba(108,92,255,0.1)_60%,transparent)]"
            />
            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              <StatueGlitch />
            </div>

            <span className="v-chip absolute left-4 top-4 sm:left-5 sm:top-5">
              <span className="size-1.5 rounded-full bg-live shadow-[0_0_8px_1px_rgba(61,220,132,0.6)]" />
              Now · Founder at GerdoAI
            </span>
            <span className="v-chip absolute right-4 top-4 hidden font-mono !text-[11.5px] sm:right-5 sm:top-5 sm:inline-flex">
              2020 → 2026
            </span>
            <div className="absolute bottom-4 left-4 flex items-center gap-2.5 sm:bottom-5 sm:left-5">
              <img src={waxSeal} alt="" className="w-11" />
              <div className="leading-tight">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted">Figma Expert</p>
                <p className="font-serif text-[16px] italic text-ink">Amirhossein Jahangir</p>
              </div>
            </div>
            <span className="v-chip absolute bottom-4 right-4 hidden sm:bottom-5 sm:right-5 sm:inline-flex">Working remotely</span>
          </div>
        </Reveal>

        <Reveal delay={240} className="h-full">
          <div className="flex h-full flex-col justify-between gap-8">
            <div>
              <p className="text-[17px] leading-[1.6] text-fg2">
                I&rsquo;m Amirhossein — a product designer working across UI/UX and design systems with an{' '}
                <span className="text-white">AI-first workflow</span>. Designing since 2020.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a href="https://calendly.com/apply-jahan/30min" target="_blank" rel="noreferrer" className="v-btn">
                  Book a call with me
                  <Arrow />
                </a>
                <a href="#work" className="v-btn-ghost">
                  See my work
                </a>
              </div>
            </div>

            <div>
              <p className="v-eyebrow !text-[11px]">Recently</p>
              <ul className="mt-3">
                {recent.map((r) => (
                  <li
                    key={r.co}
                    className="grid grid-cols-[1fr_auto] items-center gap-3 py-3 shadow-[inset_0_-1px_0_rgba(255,255,255,0.075)] last:shadow-none"
                  >
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-[14.5px] font-medium text-ink">
                        {r.co}
                        {r.live && <span className="size-1.5 rounded-full bg-live shadow-[0_0_8px_1px_rgba(61,220,132,0.6)]" />}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] text-muted">{r.role}</span>
                    </span>
                    <span className="font-mono text-[11.5px] text-fg2">{r.when}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
