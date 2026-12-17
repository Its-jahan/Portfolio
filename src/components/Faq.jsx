import { useState } from 'react'
import headshot from '../assets/headshot.png'
import { Reveal, EASE } from './motion'
import { Section } from './v2/Section'

const faqs = [
  {
    q: 'Do you take on freelance projects?',
    a: 'Yes — I\'ve run a freelance UI/UX practice since 2020 and work remotely from Yerevan, Armenia. Book a call and I\'ll tell you honestly if there\'s a fit.',
  },
  {
    q: 'What does your process look like?',
    a: 'Research and discovery first, then flows, then high-fidelity screens with a working prototype. You\'ll see progress every few days, not just once at the end.',
  },
  {
    q: 'What tools do you design with?',
    a: 'Figma for product and UI design, After Effects for motion, and an AI-first workflow with Claude, n8n/Make and Midjourney for prototyping. I\'m also front-end literate in React, HTML, CSS and JavaScript.',
  },
  {
    q: 'How much experience do you have?',
    a: 'I\'ve been designing since 2020 — freelance, plus remote roles at Ace Agency, Creator Core, Qclay, micro1 and Blazing Boost. I\'m also the founder of GerdoAI.',
  },
]

/* a plus drawn from two bars; the vertical one folds flat when open */
function PlusIcon({ open }) {
  const t = `transform 0.45s ${EASE}, opacity 0.3s ${EASE}`
  return (
    <span
      aria-hidden="true"
      className={`relative flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
        open ? 'bg-vio/20 text-vio-l' : 'bg-white/[0.06] text-fg2'
      }`}
    >
      <span className="absolute h-[1.5px] w-3 rounded-full bg-current" />
      <span
        className="absolute h-3 w-[1.5px] rounded-full bg-current"
        style={{ transform: open ? 'rotate(90deg) scaleY(0)' : 'none', transition: t }}
      />
    </span>
  )
}

export default function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <Section id="faq">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
        <div>
          <div className="lg:sticky lg:top-[120px]">
            <Reveal>
              <span className="v-eyebrow">FAQ</span>
              <h2 className="v-h2 mt-5">
                Questions,<em>answered.</em>
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <div className="v-panel v-light mt-8 max-w-[360px] p-6">
                <img src={headshot} alt="" className="size-10 rounded-full object-cover ring-1 ring-white/15" />
                <p className="mt-4 text-[17px] font-medium tracking-[-0.02em] text-ink">Still have a question?</p>
                <p className="mt-1.5 text-[14px] leading-[1.5] text-muted">
                  Book a 30-minute call and ask me anything about your product.
                </p>
                <a
                  href="https://calendly.com/apply-jahan/30min"
                  target="_blank"
                  rel="noreferrer"
                  className="v-btn v-btn--sm mt-5 !h-[36px]"
                >
                  Book a call
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="flex w-full flex-col">
          {faqs.map((item, i) => {
            const isOpen = open === i
            const id = `faq-a-${i}`
            return (
              <Reveal key={item.q} delay={i * 80}>
                <div className="shadow-[inset_0_-1px_0_rgba(255,255,255,0.075)]">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={id}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-[11px] text-subtle">0{i + 1}</span>
                      <span
                        className={`text-[18px] font-medium leading-[1.4] tracking-[-0.02em] transition-colors duration-300 ${
                          isOpen ? 'text-white' : 'text-fg2 group-hover:text-white'
                        }`}
                      >
                        {item.q}
                      </span>
                    </span>
                    <PlusIcon open={isOpen} />
                  </button>
                  <div
                    id={id}
                    className="grid transition-[grid-template-rows] duration-500"
                    style={{ gridTemplateRows: isOpen ? '1fr' : '0fr', transitionTimingFunction: EASE }}
                  >
                    <div className="overflow-hidden">
                      <p
                        className="max-w-[620px] pb-7 pl-[42px] pr-10 text-[15px] leading-[1.65] text-muted"
                        style={{
                          opacity: isOpen ? 1 : 0,
                          transform: isOpen ? 'none' : 'translateY(-6px)',
                          filter: isOpen ? 'none' : 'blur(4px)',
                          transition: `opacity 0.45s ${EASE}, transform 0.5s ${EASE}, filter 0.45s ${EASE}`,
                        }}
                      >
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
