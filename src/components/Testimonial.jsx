import avatar from '../assets/testimonial-avatar.png'
import { Reveal } from './motion'

export default function Testimonial() {
  return (
    <section className="flex w-full flex-col items-center">
      <Reveal className="w-full max-w-[760px]">
        <figure className="v-panel v-light v-beam flex flex-col items-center gap-7 px-6 py-10 text-center sm:px-12 sm:py-12">
          <span className="v-eyebrow">
            <span className="size-1.5 rounded-full bg-vio2 shadow-[0_0_10px_2px_rgba(133,120,255,0.6)]" />
            Client words
          </span>
          <blockquote className="text-[clamp(21px,2.6vw,28px)] leading-[1.4] tracking-[-0.03em] text-fg2">
            "Working with Jahan was an absolute game-changer. He didn't just design our product; he{' '}
            <strong className="font-serif text-[1.08em] font-normal italic tracking-[-0.01em] text-white">
              completely elevated our user experience
            </strong>{' '}
            with his exceptional creativity and sharp attention to detail."
          </blockquote>
          <figcaption className="flex items-center gap-3">
            <img
              src={avatar}
              alt="Nic Campanile"
              className="size-9 rounded-full object-cover ring-1 ring-white/15"
            />
            <span className="flex flex-col items-start gap-1">
              <span className="text-[14px] font-medium leading-none text-ink">Nic Campanile</span>
              <span className="text-[12px] leading-none text-muted">CEO and co-founder of Creator Core</span>
            </span>
          </figcaption>
        </figure>
      </Reveal>
    </section>
  )
}
