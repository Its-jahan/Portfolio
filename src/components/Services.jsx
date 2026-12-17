import productDesign from '../assets/service-product-design.png'
import motion from '../assets/service-motion.png'
import accessibility from '../assets/service-accessibility.png'
import chatgptLogo from '../assets/chatgpt-logo.svg'
import aiIcon from '../assets/ai-icon.svg'
import { Reveal } from './motion'
import { Section, SectionHead } from './v2/Section'

const services = [
  {
    image: productDesign,
    title: 'UI/UX & Design Systems',
    body: 'End-to-end product design for web products and dashboards, built on consistent, reusable components.',
  },
  {
    title: 'AI-First Workflow',
    body: 'Research and AI-assisted prototyping with Claude, ChatGPT, Higgsfield, Cursor and Figma.',
    isAi: true,
  },
  {
    image: motion,
    title: 'Motion & Prototyping',
    body: 'Motion graphics in After Effects and interaction-accurate prototypes for every state.',
  },
  {
    image: accessibility,
    title: 'Accessibility',
    body: 'Designing WCAG compliant systems by default, embedding accessibility from the first wireframe.',
  },
]

function AiTile() {
  return (
    <div className="relative flex size-full items-center justify-center bg-[radial-gradient(80%_70%_at_50%_30%,rgba(255,255,255,0.099),transparent_70%),#0f0f14]">
      {/* back tile: graphite, ChatGPT knot */}
      <div className="absolute left-[calc(50%-74px)] top-[calc(50%-14px)] flex size-[68px] -rotate-[10deg] items-center justify-center rounded-[18px] bg-gradient-to-br from-[#34343d] to-[#18181e] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_0_1px_rgba(255,255,255,0.06),0_14px_26px_-10px_rgba(0,0,0,0.9)]">
        <img src={chatgptLogo} alt="" className="size-9 opacity-90" />
      </div>
      {/* front tile: violet, burst */}
      <div className="absolute left-[calc(50%-14px)] top-[calc(50%-46px)] flex size-[68px] rotate-[9deg] items-center justify-center rounded-[18px] bg-gradient-to-br from-[#55555f] to-[#2a2a31] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_0_1px_rgba(255,255,255,0.225),0_16px_34px_-10px_rgba(255,255,255,0.36)]">
        <img src={aiIcon} alt="" className="size-9" />
      </div>
    </div>
  )
}

export default function Services() {
  return (
    <Section id="services">
      <SectionHead eyebrow="Capabilities" title="What I bring" em="to a product team.">
        Across phones, desktops, browsers, clouds, and every surface where work actually happens.
      </SectionHead>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service, si) => (
          <Reveal key={service.title} delay={si * 90} className="h-full">
            <article className="v-panel v-light group flex h-full flex-col overflow-hidden !rounded-[22px] p-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[16px] lg:aspect-square ring-1 ring-white/[0.07]">
                {service.isAi ? (
                  <AiTile />
                ) : (
                  <img
                    src={service.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover brightness-[0.92] transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(12,12,16,0.55))]" />
                <span className="absolute left-3 top-3 font-mono text-[11px] text-white/60">0{si + 1}</span>
              </div>
              <div className="flex flex-col gap-2 px-3 pb-4 pt-5">
                <h3 className="text-[17px] font-medium leading-tight tracking-[-0.02em] text-ink">{service.title}</h3>
                <p className="text-[13.5px] leading-[1.55] text-muted">{service.body}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
