import { useState } from 'react'
import { Reveal, EASE } from './motion'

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
    <section id="faq" className="flex w-full flex-col gap-10">
      <Reveal>
        <div className="flex flex-col items-center text-center">
          <span className="v-eyebrow">FAQ</span>
          <h2 className="v-h2 mt-5 !text-[clamp(32px,4.4vw,48px)]">
            Questions,<em>answered.</em>
          </h2>
        </div>
      </Reveal>

      <div className="flex w-full flex-col">
        {faqs.map((item, i) => {
          const isOpen = open === i
          const id = `faq-a-${i}`
          return (
            <Reveal key={item.q} delay={i * 80}>
              <div
                className={i < faqs.length - 1 ? 'shadow-[inset_0_-1px_0_rgba(255,255,255,0.075)]' : ''}
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={id}
                  className="group flex w-full items-center justify-between gap-6 py-5 text-left"
                >
                  <span
                    className={`text-[17px] font-medium leading-[1.4] tracking-[-0.02em] transition-colors duration-300 ${
                      isOpen ? 'text-white' : 'text-fg2 group-hover:text-white'
                    }`}
                  >
                    {item.q}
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
                      className="max-w-[560px] pb-6 pr-10 text-[15px] leading-[1.6] text-muted"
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

      <Reveal>
        <div className="v-panel v-light flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-[17px] font-medium tracking-[-0.02em] text-ink">Still have a question?</p>
            <p className="mt-1.5 text-[14px] leading-[1.5] text-muted">
              Book a 30-minute call and ask me anything about your product.
            </p>
          </div>
          <a
            href="https://calendly.com/apply-jahan/30min"
            target="_blank"
            rel="noreferrer"
            className="v-btn v-btn--sm !h-[38px] !px-[18px] shrink-0"
          >
            Book a call
          </a>
        </div>
      </Reveal>
    </section>
  )
}
