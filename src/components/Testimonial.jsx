import avatar from '../assets/testimonial-avatar.webp'
import { Reveal } from './motion'
import { Section } from './v2/Section'

export default function Testimonial() {
  return (
    <Section>
      <Reveal>
        <figure className="v-panel v-light v-beam grid gap-10 overflow-hidden p-[clamp(24px,4vw,48px)] md:grid-cols-[1.7fr_1fr] md:gap-14">
          <span aria-hidden="true" className="v-beam__ring"><span className="v-beam__spin" /></span>
          <div className="relative">
            <span className="v-eyebrow relative">Client words</span>
            <blockquote className="relative mt-6 text-[clamp(22px,2.6vw,32px)] font-medium leading-[1.3] tracking-[-0.03em] text-fg2">
              Working with Jahan was an absolute game-changer. He didn&rsquo;t just design our product; he{' '}
              <strong className="font-serif text-[1.08em] font-normal italic tracking-[-0.01em] text-white">
                completely elevated our user experience
              </strong>{' '}
              with his exceptional creativity and sharp attention to detail.
            </blockquote>
          </div>

          <figcaption className="flex flex-col justify-end gap-5 md:border-l md:border-white/[0.07] md:pl-10">
            <img src={avatar} alt="Nic Campanile" className="size-14 rounded-full object-cover ring-1 ring-white/15" />
            <div>
              <p className="text-[16px] font-medium text-ink">Nic Campanile</p>
              <p className="mt-1 text-[13px] text-muted">CEO and co-founder of Creator Core</p>
            </div>
            <p className="font-mono text-[11.5px] text-subtle">Product Designer at Creator Core · 2023 → 2026</p>
          </figcaption>
        </figure>
      </Reveal>
    </Section>
  )
}
